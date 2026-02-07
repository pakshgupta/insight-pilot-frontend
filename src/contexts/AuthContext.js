import { createContext, useContext } from "react";

const AuthContext = createContext();
export default AuthContext;

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (context == null) {
    throw new Error("useAuthContext must be used in a DatasetsProvider");
  }
  return context;
};
