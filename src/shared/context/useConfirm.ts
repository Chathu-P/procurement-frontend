import { useContext } from "react";
import { ConfirmContext } from "./confirmContextInstance";

export function useConfirm() {
  return useContext(ConfirmContext);
}
