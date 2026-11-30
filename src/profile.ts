/**
 * Your intro content. Edit this file to make the reel yours.
 * The reel is 15 seconds: hello, who you are, what you do, proof, call to action.
 */
export const PROFILE = {
  name: 'Stranger',
  role: 'Technical Communicator',
  pitch: 'I turn complex systems into things people can use, and explain.',
  audience: 'technical communicators',
  skills: [
    'Solidity',
    'USDC payments',
    'React',
    'TypeScript',
    'Arc',
    'Circle Wallets',
    'Developer docs',
    'API design',
  ],
  stats: [
    { value: 12, suffix: '', label: 'apps shipped' },
    { value: 6, suffix: '', label: 'chains used' },
    { value: 100, suffix: '%', label: 'documented' },
  ],
  snippet: [
    '// one call, one clear sentence',
    'await sendUsdc({',
    '  to: "you",',
    '  amount: "0.25",',
    '})',
  ],
  docLine: 'Sends 0.25 USDC to a wallet. Fees are paid in USDC too.',
  cta: "Let's write the docs together.",
} as const

export const REEL_SECONDS = 15
