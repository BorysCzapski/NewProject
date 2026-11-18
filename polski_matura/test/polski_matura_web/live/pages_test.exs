defmodule PolskiMaturaWeb.PagesTest do
  use PolskiMaturaWeb.ConnCase
  import Phoenix.LiveViewTest

  test "strona główna i lista lektur", %{conn: conn} do
    {:ok, _lv, html} = live(conn, ~p"/")
    assert html =~ "Matura z polskiego"
    {:ok, _lv, html} = live(conn, ~p"/lektury")
    assert html =~ "Antygona" and html =~ "w przygotowaniu"
  end

  test "opracowanie lektury", %{conn: conn} do
    {:ok, _lv, html} = live(conn, ~p"/lektury/makbet")
    assert html =~ "Streszczenie" and html =~ "Pytania ustne"
  end

  test "quiz z treści przechodzi do wyniku", %{conn: conn} do
    {:ok, lv, _} = live(conn, ~p"/quiz/tresc?lektura=antygona")
    for _ <- 1..7 do
      render_click(lv, "odpowiedz", %{"i" => "0"})
      html = render_click(lv, "dalej")
      if html =~ "Wynik:", do: assert(html =~ "/ 7")
    end
    assert render(lv) =~ "Wynik:"
  end

  test "quiz z motywów", %{conn: conn} do
    {:ok, lv, html} = live(conn, ~p"/quiz/motywy")
    assert html =~ "Pytanie 1"
    assert render_click(lv, "odpowiedz", %{"i" => "0"}) =~ "Dalej"
  end
end
