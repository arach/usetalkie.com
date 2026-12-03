// Reserved acquisition source for people who have only requested an installer.
export const DOWNLOAD_CONTACT_SOURCE = 'website-download'

export const downloadPlatforms = {
  mac: {
    heading: 'Your Mac download is ready.',
    instructions: 'Open the disk image on your Mac, then drag Talkie into Applications.',
    subject: 'Your Talkie for Mac download link',
    label: 'Download Talkie for Mac',
    destination: process.env.TALKIE_MAC_DOWNLOAD_URL || 'https://github.com/arach/usetalkie.com/releases/latest/download/Talkie.dmg',
  },
  ios: {
    heading: 'Talkie for your iPhone',
    instructions: 'Open the link on your iPhone and tap Get in the App Store.',
    subject: 'Your Talkie for iPhone download link',
    label: 'Get Talkie on the App Store',
    destination: process.env.TALKIE_IOS_INSTALL_URL || 'https://apps.apple.com/us/app/talkie-phone/id6772218709',
  },
  homebrew: {
    heading: 'Install Talkie with Homebrew',
    instructions: 'Run this command in Terminal on your Mac.',
    subject: 'Install Talkie with Homebrew',
    label: 'View the Talkie Homebrew tap',
    destination: 'https://github.com/arach/homebrew-talkie',
  },
  testflight: {
    heading: 'You’re invited to the Talkie beta.',
    instructions: 'Open the invitation on your iPhone. TestFlight will walk you through installing the beta.',
    subject: 'Your Talkie TestFlight link',
    label: 'Join the Talkie beta on TestFlight',
    destination: 'https://testflight.apple.com/join/B5Dmg9M8',
  },
}

export type DownloadPlatform = keyof typeof downloadPlatforms
