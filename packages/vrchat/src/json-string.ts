import * as z from "zod";

/**
 * JSON を文字列として運ぶ値。VRChat はメッセージ本体も `content` もこの形で送ってくる。
 */
export const JsonStringSchema = z.string().transform((value, ctx) => {
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed;
  } catch {
    ctx.addIssue({ code: "custom", message: "Invalid JSON" });
    return z.NEVER;
  }
});
