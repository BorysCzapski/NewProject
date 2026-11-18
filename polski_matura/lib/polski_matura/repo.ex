defmodule PolskiMatura.Repo do
  use Ecto.Repo,
    otp_app: :polski_matura,
    adapter: Ecto.Adapters.SQLite3
end
