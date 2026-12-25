'use server'

import { getUserData } from "@/src/lib/getUserData";
import { ProfilePage } from "@/src/app/[lang]/user/[username]/profile";
import { BannedUserProfile } from "@/src/components/banned-user-profile";
import { Metadata } from "next";
import UserNotFound from "@/src/components/user-not-found";
import { checkCanViewProfile } from "@/src/lib/auth/checkCanViewProfileServerAction";
import { PrivateProfilePage } from "@/src/components/private-profile-page";
import { AdminProfileIndicator } from "@/src/components/admin-profile-indicator";
import { ProfileLoadError } from "@/src/components/profile-load-error";
import { langParam } from "@/src/lib/seo/meta";
import { translations } from "@/src/constants/translations";
import { prisma } from "@/src/lib/prisma";
import { CATALOGUE_ROWS } from "@/src/lib/gameTarget";
import { reviewViewer, visibleReviewWhere } from "@/src/lib/reviewVisibility";
import { profileHighlights } from "@/src/lib/player/pins";
import { loadGroupBadges } from "@/src/app/[lang]/gamification/group-badges/data";

interface Props {
  params: Promise<{ username: string }>;
}

const getUserDataServer = (async (username: string) => {
  const userData = await getUserData(username);
  return userData;
});

export async function generateMetadata({ params }: { params: Promise<{ username: string; lang?: string }> }): Promise<Metadata> {
  const p = await params;
  const { username } = p;
  const userData = await getUserDataServer(username);
  const t = translations[langParam(p)];
  return {
    title: `${userData?.name || t["nav.profile"]} | Game9K`,
    description: t["meta.description"],
  };
}

/** For the parts a profile can do without: log, and go on with null. */
const skip = (what: string) => (error: unknown) => {
  console.error(`Profile ${what} failed:`, error);
  return null;
};

export default async function Profile({ params }: Props) {
  const { username } = await params;

  try {
    const userData = await getUserDataServer(username);

    if (!userData) {
      return <UserNotFound/>;
    }

    // Passar a data original em vez de uma string formatada
    const joinDate = userData.createdAt;

    // Se o utilizador está banido, mostrar o componente de perfil banido
    if (userData.isBanned) {
      return (
        <BannedUserProfile
          userImage={userData.image}
          name={userData.name}
          userName={userData.username}
          joinDate={joinDate}
        />
      );
    }

    // Check if profile is private and user cannot view it
    if (!userData.isProfilePublic) {
      const canViewProfile = await checkCanViewProfile(userData.username);
      
      if (!canViewProfile) {
        return <PrivateProfilePage />;
      }
    }

    // Fast, DB-only facts that belong in the FIRST paint: the header numbers
    // and the status chips render server-side while the heavy part (the
    // game cards of the grid) keeps loading asynchronously on the client
    // through /api/profile/initial-data. A failure here is non-fatal - that
    // client call fills the same numbers in later.
    const [highlights, statusGroups, initialReviewCount, groupBadges] = await Promise.all([
      profileHighlights(userData.id).catch(skip("highlights")),
      prisma.userGameStatus
        .groupBy({ by: ["status"], where: { userId: userData.id, ...CATALOGUE_ROWS }, _count: { status: true } })
        .catch(skip("status counts")),
      reviewViewer()
        .then((viewer) => prisma.review.count({ where: { userId: userData.id, ...CATALOGUE_ROWS, ...visibleReviewWhere(viewer) } }))
        .catch(skip("review count")),
      // S7: only on a public profile, and without group names (doc 20 §3.2).
      userData.isProfilePublic ? loadGroupBadges(userData.id, "public").catch(skip("group badges")) : null,
    ]);
    const initialStatusCounts = statusGroups
      ? Object.fromEntries(statusGroups.map((group) => [group.status, group._count.status]))
      : undefined;

    return (
      <ProfilePage
        userId={userData.id}
        userImage={userData.image}
        name={userData.name}
        userName={userData.username}
        joinDate={joinDate}
        isBanned={userData.isBanned}
        bio={userData.bio}
        isProfilePublic={userData.isProfilePublic}
        isPrivateProfile={!userData.isProfilePublic}
        initialStatusCounts={initialStatusCounts}
        initialReviewCount={initialReviewCount ?? undefined}
        highlights={highlights}
        groupBadges={userData.isProfilePublic ? groupBadges : null}
      />
    );

  } catch (error) {
    console.error('Error in Profile component:', error);
    return <ProfileLoadError />;
  }
}