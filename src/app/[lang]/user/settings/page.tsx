import { Suspense } from 'react';
import { ProfileSettings } from './settings-view';

/** The form fills itself in the browser; reading `?linked=1` there needs the boundary. */
export default function SettingsPage() {
    return (
        <Suspense>
            <ProfileSettings />
        </Suspense>
    );
}
