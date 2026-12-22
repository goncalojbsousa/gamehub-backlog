/**
 * Doc 80 · Runs inline in a cached listing page, before its grid is painted: marks <html> on a
 * light device so globals.css (.fit-grid) puts the light games first at once. React then sorts
 * the cards the same way (useLightDevice), so nothing moves and Tab follows what is seen.
 * Same rules as useLightDevice: nothing at all where the player agreed to Clarity.
 */
import { CONSENT_KEY } from '@/src/lib/clarity/policy';
import { tierOf } from './tier';

export const LIGHT_SCRIPT = `(function(){try{var c=localStorage.getItem(${JSON.stringify(CONSENT_KEY)});if(c&&c.indexOf('"yes"')>=0)return;var n=navigator;if((${tierOf.toString()})(n.deviceMemory,n.hardwareConcurrency||4)==='light')document.documentElement.setAttribute('data-fit','light')}catch(e){}})()`;
