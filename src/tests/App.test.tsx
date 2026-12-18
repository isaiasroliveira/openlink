import { afterEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { App } from "../App";
import { ProfilePage } from "../pages/ProfilePage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { profile } from "../config/profile";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  history.replaceState(null, "", "/");
  document.title = "";
});

test("renders configured identity and safe social destinations", () => {
  const customProfile = {
    ...profile,
    name: "Ana Clara Souza",
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/example" as const, icon: "linkedin" as const },
      { label: "GitHub", url: "https://github.com/example" as const, icon: "github" as const },
    ],
  };
  render(<ProfilePage data={customProfile} />);

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Ana Clara Souza");

  for (const link of customProfile.links) {
    const anchor = screen.getByRole("link", { name: `${link.label} (abre em nova aba)` });
    expect(anchor.getAttribute("href")).toBe(link.url);
    expect(anchor.getAttribute("target")).toBe("_blank");
    const relTokens = (anchor.getAttribute("rel") ?? "").split(/\s+/);
    expect(relTokens).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
  }
});

test.each([null, undefined, "", "   "])("omits an empty tag: %s", tag => {
  render(<ProfilePage data={{ ...profile, tag }} />);
  expect(screen.queryByTestId("availability")).toBeNull();
});

test("renders custom tag and optional captions without parsing markup", () => {
  const data = {
    ...profile,
    tag: "  Aberto a colaborações  ",
    links: [
      { ...profile.links[0], caption: "<b>Bastidores</b>" },
      { ...profile.links[1], caption: "Projetos recentes" },
    ],
  };
  const { container } = render(<ProfilePage data={data} />);

  expect(screen.getByText("Aberto a colaborações")).toBeTruthy();
  const primaryAnchor = screen.getByRole("link", {
    name: `${profile.links[0].label} <b>Bastidores</b> (abre em nova aba)`,
  });
  expect(primaryAnchor.querySelector("b")).toBeNull();
  expect(container.querySelector("b")).toBeNull();
  expect(
    screen.getByRole("link", { name: `${profile.links[1].label} Projetos recentes (abre em nova aba)` }),
  ).toBeTruthy();
});

test("renders the empty links state while keeping share accessible", () => {
  render(<ProfilePage data={{ ...profile, links: [] }} />);
  expect(screen.getByText("Novos links serão publicados em breve.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Compartilhar esta página" })).toBeTruthy();
});

test("copies the URL when native sharing is unavailable and resets toast timer on rapid clicks", async () => {
  vi.useFakeTimers();
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<ProfilePage />);

  const shareButton = screen.getByRole("button", { name: "Compartilhar esta página" });

  await act(async () => {
    fireEvent.click(shareButton);
    await Promise.resolve();
  });
  expect(screen.getByRole("status").textContent).toBe("Link copiado.");

  await act(async () => {
    vi.advanceTimersByTime(1800);
  });
  expect(screen.getByRole("status").textContent).toBe("Link copiado.");

  await act(async () => {
    fireEvent.click(shareButton);
    await Promise.resolve();
  });

  await act(async () => {
    vi.advanceTimersByTime(1800);
  });
  expect(screen.getByRole("status").textContent).toBe("Link copiado.");

  await act(async () => {
    vi.advanceTimersByTime(600);
  });
  expect(screen.getByRole("status").textContent).toBe("");
  expect(writeText).toHaveBeenCalledTimes(2);
  expect(writeText).toHaveBeenLastCalledWith(location.href);
});

test("handles missing or failing clipboard gracefully", async () => {
  vi.stubGlobal("navigator", {});
  const { unmount } = render(<ProfilePage />);
  fireEvent.click(screen.getByRole("button", { name: "Compartilhar esta página" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Não foi possível compartilhar."));
  unmount();

  const writeText = vi.fn().mockRejectedValue(new Error("Permission denied"));
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<ProfilePage />);
  fireEvent.click(screen.getByRole("button", { name: "Compartilhar esta página" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Não foi possível compartilhar."));
});

test("uses native sharing when available", async () => {
  const share = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { share });
  render(<ProfilePage />);
  fireEvent.click(screen.getByRole("button", { name: "Compartilhar esta página" }));
  await waitFor(() =>
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: location.href })),
  );
});

test("shows sharing errors but treats cancellation silently", async () => {
  const share = vi.fn().mockRejectedValue(new Error("Unavailable"));
  vi.stubGlobal("navigator", { share });
  const { unmount } = render(<ProfilePage />);
  fireEvent.click(screen.getByRole("button", { name: "Compartilhar esta página" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Não foi possível compartilhar."));
  unmount();

  share.mockRejectedValue(new DOMException("Cancelled", "AbortError"));
  render(<ProfilePage />);
  fireEvent.click(screen.getByRole("button", { name: "Compartilhar esta página" }));
  await waitFor(() => expect(share).toHaveBeenCalledTimes(2));
  expect(screen.getByRole("status").textContent).toBe("");
});

test("App routes /, /index.html and unknown paths with proper title and noindex cleanup", () => {
  history.replaceState(null, "", "/");
  const { unmount: unmountRoot } = render(<App />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(profile.name);
  expect(document.title).toBe(`${profile.name} | Links`);
  expect(document.querySelector('meta[name="robots"]')).toBeNull();
  unmountRoot();

  history.replaceState(null, "", "/index.html");
  const { unmount: unmountIndex } = render(<App />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(profile.name);
  unmountIndex();

  history.replaceState(null, "", "/rota-desconhecida");
  const { unmount: unmountMissing } = render(<App />);
  expect(screen.getByRole("link", { name: "Voltar ao perfil" }).getAttribute("href")).toBe("/");
  expect(document.title).toBe(`Página não encontrada | ${profile.name}`);
  expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
  unmountMissing();
  expect(document.querySelector('meta[name="robots"]')).toBeNull();
});

test("missing pages offer a route home and disable indexing", () => {
  render(<NotFoundPage />);
  expect(screen.getByRole("link", { name: "Voltar ao perfil" }).getAttribute("href")).toBe("/");
  expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
});
