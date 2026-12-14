import { redirect } from "next/navigation";
import { SignInPage } from "@/src/app/auth/sign-in/signin";
import { checkIsAuthenticated } from "@/src/lib/auth/checkIsAuthenticated";
import { getProviderAvailability } from "@/src/lib/auth/providerStatus";

/**
 * Sign-in route.
 *
 * The provider list is resolved on the server and passed down as booleans: the
 * page must not offer a button for a provider Auth.js did not register (that is
 * what produced `?error=Configuration` when Discord credentials were missing),
 * and the credentials themselves must never reach the client bundle.
 */
const SignIn: React.FC = async () => {

    const isAuthenticated = await checkIsAuthenticated();

    if (isAuthenticated) {
        redirect('/');
    } else {
        return <SignInPage providers={getProviderAvailability()} />;
    }
};

export default SignIn;
