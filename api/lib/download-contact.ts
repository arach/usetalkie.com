// Reserved acquisition source for people who have only requested an installer.
export const DOWNLOAD_CONTACT_SOURCE = 'website-download'

export const downloadPlatforms = {
  mac: {
    introduction: 'Thanks for trying Talkie. Open this email on your Mac when you’re ready to install.',
    instructions: 'Open the disk image on your Mac, then drag Talkie into Applications.',
    subject: 'Your Talkie for Mac download',
    label: 'Download Talkie for Mac',
    destination: process.env.TALKIE_MAC_DOWNLOAD_URL || 'https://github.com/arach/usetalkie.com/releases/latest/download/Talkie.dmg',
  },
  ios: {
    introduction: 'Thanks for trying Talkie. You can get the app on your iPhone using the link below.',
    instructions: 'Open the link on your iPhone and tap Get in the App Store.',
    subject: 'Your Talkie for iPhone download link',
    label: 'Get Talkie on the App Store',
    destination: process.env.TALKIE_IOS_INSTALL_URL || 'https://apps.apple.com/us/app/talkie-phone/id6772218709',
  },
  homebrew: {
    introduction: 'Thanks for trying Talkie. You can install it on your Mac with Homebrew.',
    instructions: 'Run this command in Terminal on your Mac.',
    subject: 'Install Talkie with Homebrew',
    label: 'View the Talkie Homebrew tap',
    destination: 'https://github.com/arach/homebrew-talkie',
  },
  testflight: {
    introduction: 'Thanks for trying the Talkie beta. Here’s your TestFlight invitation.',
    instructions: 'Open the invitation on your iPhone. TestFlight will walk you through installing the beta.',
    subject: 'Your Talkie TestFlight link',
    label: 'Join the Talkie beta on TestFlight',
    destination: 'https://testflight.apple.com/join/B5Dmg9M8',
  },
}

export type DownloadPlatform = keyof typeof downloadPlatforms
