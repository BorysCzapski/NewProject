defmodule PolskiMaturaWeb.LekturaLive do
  use PolskiMaturaWeb, :live_view

  alias PolskiMatura.Lektury

  def mount(%{"slug" => slug}, _session, socket) do
    case Lektury.get(slug) do
      %{gotowa?: true} = l ->
        {:ok, socket |> assign(:page_title, l.tytul) |> assign(:l, l)}

      _ ->
        {:ok, socket |> put_flash(:error, "Ta lektura nie ma jeszcze opracowania.") |> push_navigate(to: ~p"/lektury")}
    end
  end

  def render(assigns) do
    ~H"""
    <Layouts.app flash={@flash}>
      <.link navigate={~p"/lektury"} class="text-sm link">← Wszystkie lektury</.link>

      <div>
        <h1 class="text-3xl font-bold">{@l.tytul}</h1>
        <p class="text-base-content/70">{@l.autor} · {@l.epoka}</p>
      </div>

      <div class="flex gap-2">
        <.link navigate={~p"/quiz/tresc?lektura=#{@l.slug}"} class="btn btn-primary btn-sm">
          Quiz z treści tej lektury
        </.link>
      </div>

      <section class="space-y-2">
        <h2 class="text-xl font-semibold">Streszczenie</h2>
        <p :for={akapit <- @l.streszczenie}>{akapit}</p>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-semibold">Motywy</h2>
        <ul class="space-y-2">
          <li :for={m <- @l.motywy} class="rounded-box bg-base-200 p-3">
            <p class="font-medium">{m.nazwa}</p>
            <p class="text-sm">{m.opis}</p>
          </li>
        </ul>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-semibold">Zagadnienia</h2>
        <ul class="space-y-2">
          <li :for={z <- @l.zagadnienia} class="rounded-box bg-base-200 p-3">
            <p class="font-medium">{z.tytul}</p>
            <p class="text-sm">{z.opis}</p>
          </li>
        </ul>
      </section>

      <section class="space-y-2">
        <h2 class="text-xl font-semibold">Pytania ustne i przykładowe odpowiedzi</h2>
        <p class="text-sm text-base-content/70">
          To autorskie propozycje odpowiedzi do typowych pytań, nie oficjalny klucz CKE.
        </p>
        <details :for={p <- @l.pytania_ustne} class="collapse collapse-arrow bg-base-200">
          <summary class="collapse-title font-medium">{p.pytanie}</summary>
          <div class="collapse-content text-sm">{p.odpowiedz}</div>
        </details>
      </section>
    </Layouts.app>
    """
  end
end
