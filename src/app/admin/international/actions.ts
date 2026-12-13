"use server";
import { deleteInternationalProgram, saveInternationalProgram } from "../programs/actions";

export async function saveProgram(id: string, previous: Parameters<typeof saveInternationalProgram>[1], formData: FormData) {
  return saveInternationalProgram(id, previous, formData);
}

export async function deleteProgram(formData: FormData) {
  return deleteInternationalProgram(formData);
}
