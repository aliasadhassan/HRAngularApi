import { LogLevel, PublicClientApplication, IPublicClientApplication } from '@azure/msal-browser';

export function MSALInstanceFactory(): IPublicClientApplication {
  return new PublicClientApplication({
    auth: {
      clientId: '94e07c71-1694-417b-bedb-59a982205dc8',
      authority: 'https://login.microsoftonline.com/common',
      // Jis address par app khuli ho (localhost:4200 ya https://app.hr-cloud.online).
      // Har address Entra app registration > SPA redirect URIs mein hona chahiye.
      redirectUri: window.location.origin + '/auth-callback',
      postLogoutRedirectUri: window.location.origin + '/login',
    },
    cache: {
      cacheLocation: 'localStorage'
    },
    system: {
      loggerOptions: {
        loggerCallback: () => {},
        logLevel: LogLevel.Warning,
      },
    },
  });
}