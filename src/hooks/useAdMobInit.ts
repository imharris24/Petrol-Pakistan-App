import { useEffect } from 'react';
import { Platform } from 'react-native';

let mobileAdsModule: any = null;
let consentModule: any = null;

function getMobileAds() {
  if (mobileAdsModule) return mobileAdsModule;
  try {
    mobileAdsModule = require('react-native-google-mobile-ads').default;
    return mobileAdsModule;
  } catch {
    return null;
  }
}

function getConsentModule() {
  if (consentModule) return consentModule;
  try {
    consentModule = require('react-native-google-mobile-ads').AdsConsent;
    return consentModule;
  } catch {
    return null;
  }
}

async function requestConsent(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  const AdsConsent = getConsentModule();
  if (!AdsConsent) return true;

  try {
    const consentInfo = await AdsConsent.requestInfoUpdate();

    if (consentInfo.status === 1) {
      const formResult = await AdsConsent.showForm();
      return formResult.userAnswer === 1 || formResult.userAnswer === 2;
    }

    return consentInfo.status === 2 || consentInfo.status === 3;
  } catch {
    return true;
  }
}

export function useAdMobInit() {
  useEffect(() => {
    const init = async () => {
      const mobileAds = getMobileAds();
      if (!mobileAds) return;

      const hasConsent = await requestConsent();

      if (hasConsent) {
        try {
          await mobileAds().initialize();
        } catch {
          // AdMob initialization failed silently
        }
      }
    };

    void init();
  }, []);
}
