// Runs once when the server starts.
export const register = async () => {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { deleteExpiredAccounts } = await import("@/lib/verification");
    void deleteExpiredAccounts();
    setInterval(deleteExpiredAccounts, 60 * 60 * 1000).unref();
  }
};
