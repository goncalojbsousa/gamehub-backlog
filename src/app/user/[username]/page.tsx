'use server'

import { getUserData } from "@/src/lib/getUserData";
import { ProfilePage } from "@/src/app/user/[username]/profile";
import { BannedUserProfile } from "@/src/components/banned-user-profile";
import { Metadata } from "next";
import UserNotFound from "@/src/components/user-not-found";
import { checkCanViewProfile } from "@/src/lib/auth/checkCanViewProfileServerAction";
import { PrivateProfilePage } from "@/src/components/private-profile-page";
import { AdminProfileIndicator } from "@/src/components/admin-profile-indicator";
import { ProfileLoadError } from "@/src/components/profile-load-error";
import { localeFromCookie } from "@/src/lib/localeFromCookie";
import { translations } from "@/src/constants/translations";
import { prisma } from "@/src/lib/prisma";
import { reviewViewer, visibleReviewWhere } from "@/src/lib/reviewVisibility";
import { profileHighlights, type ProfileHighlights } from "@/src/lib/player/pins";

interface Props {
  params: Promise<{ username: string }>;
}

const getUserDataServer = (async (username: string) => {
  const userData = await getUserData(username);
  return userData;
});

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const userData = await getUserDataServer(username);
  const t = translations[await localeFromCookie()];
  return {
    title: `${userData?.name || t["nav.profile"]} | Game9K`,
    description: t["meta.description"],
  };
}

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
    // and the status chips render server-side while the heavy part (the IGDB
    // game details for the grid) keeps loading asynchronously on the client
    // through /api/profile/getInitialData. A failure here is non-fatal - that
    // client call fills the same numbers in later.
    let highlights: ProfileHighlights | null = null;
    try {
      highlights = await profileHighlights(userData.id);
    } catch (error) {
      console.error("Error loading profile highlights:", error);
    }

    let initialStatusCounts: Record<string, number> | undefined;
    let initialReviewCount: number | undefined;
    try {
      const [statusGroups, viewer] = await Promise.all([
        prisma.userGameStatus.groupBy({
          by: ["status"],
          where: { userId: userData.id },
          _count: { status: true },
        }),
        reviewViewer(),
      ]);
      const counts: Record<string, number> = {};
      statusGroups.forEach((g) => {
        counts[g.status] = g._count.status;
      });
      initialStatusCounts = counts;
      initialReviewCount = await prisma.review.count({
        where: { userId: userData.id, ...visibleReviewWhere(viewer) },
      });
    } catch (error) {
      console.error("Error prefetching profile stats:", error);
    }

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
        initialReviewCount={initialReviewCount}
        highlights={highlights}
      />
    );

  } catch (error) {
    console.error('Error in Profile component:', error);
    return <ProfileLoadError />;
  }
}