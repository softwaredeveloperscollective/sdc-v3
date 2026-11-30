import useUserSession from "./useUserSession";

export const useIsUserEditor = () => {
  const user = useUserSession();
  return user?.role === "ADMIN" || user?.role === "MOD";
};
