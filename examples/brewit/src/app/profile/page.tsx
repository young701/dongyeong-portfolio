import { PageHeader } from "@/components/PageHeader";
import { dbReady } from "@/lib/recipes";
import { ProfileSettings } from "./ProfileSettings";

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="프로필" />
      <ProfileSettings cloudEnabled={dbReady()} />
    </>
  );
}
