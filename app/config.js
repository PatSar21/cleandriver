/* CleanDriver config.
   Verbindung zum Supabase-Projekt "cleandriver" (eu-central-1, Frankfurt).
   Der Publishable Key darf öffentlich im Browser stehen — jede Tabelle ist per
   Row Level Security geschützt (siehe docs/supabase_setup.sql).
   Google-/Apple-Login bleiben aus, bis die Anbieter in Supabase eingerichtet sind. */
window.CLEANDRIVER_CONFIG = {
  SUPABASE_URL: "https://kzghvpermkhlcqsqpyon.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_tYAkvpQqsFGLSFl0Dx4b_Q_CngcWOXo",
  ENABLE_GOOGLE: false,
  ENABLE_APPLE: false
};
