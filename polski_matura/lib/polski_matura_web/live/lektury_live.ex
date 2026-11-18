defmodule PolskiMaturaWeb.LekturyLive do
  use PolskiMaturaWeb, :live_view

  alias PolskiMatura.Lektury

  def mount(_params, _session, socket) do
    lektury = Lektury.all()

    grupy =
      for {klucz, nazwa} <- Lektury.zakresy() do
        {nazwa, Enum.filter(lektury, &(&1.zakres == klucz))}
      end

    {:ok, socket |> assign(:page_title, "Lektury") |> assign(:grupy, grupy)}
  end

  def render(assigns) do
    ~H"""
    <Layouts.app flash={@flash}>
      <h1 class="text-3xl font-bold">Lektury</h1>

      <section :for={{nazwa, lektury} <- @grupy} class="space-y-2">
        <h2 class="text-xl font-semibold">{nazwa}</h2>
        <ul class="divide-y divide-base-300 rounded-box bg-base-200">
          <li :for={l <- lektury}>
            <.link
              :if={l.gotowa?}
              navigate={~p"/lektury/#{l.slug}"}
              class="flex items-center justify-between px-4 py-3 hover:bg-base-300"
            >
              <span><span class="font-medium">{l.autor}</span>, {l.tytul}</span>
              <span class="badge badge-success badge-sm">opracowanie</span>
            </.link>
            <div :if={!l.gotowa?} class="flex items-center justify-between px-4 py-3 opacity-60">
              <span><span class="font-medium">{l.autor}</span>, {l.tytul}</span>
              <span class="badge badge-ghost badge-sm">w przygotowaniu</span>
            </div>
          </li>
        </ul>
      </section>
    </Layouts.app>
    """
  end
end
