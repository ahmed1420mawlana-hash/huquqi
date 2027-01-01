import { redirect } from "next/navigation";

/** Old address: the join page now has both kinds. */
export default function JoinProvider() {
  redirect("/join?as=provider");
}
