import { useMemo, useState } from 'react'
import { useAccount, useReadContract, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { ConnectKitButton } from 'connectkit'
import { erc20Abi, isAddress, type Address } from 'viem'
import { arcTestnet } from 'viem/chains'
import { AlertCircle, Check, ExternalLink, Loader2 } from 'lucide-react'
import { TokenUSDC } from '@web3icons/react'
import { buildTxExplorerUrl, getUsdc } from '@/onchain-facts'
import { Amount, AmountError, parseAmount, usdcDecimalsFor } from '@/onchain-money'
import { PROFILE } from '@/profile'

const CHAIN_ID = arcTestnet.id
const PRESETS = ['0.01', '0.05', '0.10', '0.25']
const configured = (import.meta.env.VITE_TIP_RECIPIENT as string | undefined)?.trim()
const CONFIGURED_RECIPIENT: Address | undefined = configured && isAddress(configured) ? configured : undefined

const short = (a: string) => `${a.slice(0, 6)}...${a.slice(-4)}`

function friendlyError(error: unknown): string | null {
  const message = (error as { message?: string } | null)?.message?.toLowerCase() ?? ''
  if (message.includes('user rejected') || message.includes('denied')) return null
  if (message.includes('insufficient') || message.includes('exceeds balance')) return 'Not enough USDC. Use Get test USDC in the sidebar.'
  if (message.includes('reverted')) return 'The transfer failed onchain. Try again.'
  return 'Something went wrong. Try again.'
}

export function TipCard() {
  const { address, chainId, isConnected } = useAccount()
  const { switchChain, isPending: switching } = useSwitchChain()
  const [previewSelf, setPreviewSelf] = useState(false)
  const [amount, setAmount] = useState('0.05')

  const usdc = getUsdc(CHAIN_ID)
  const recipient: Address | undefined = CONFIGURED_RECIPIENT ?? (previewSelf ? address : undefined)

  const { data: balance } = useReadContract({
    address: usdc?.address as Address | undefined,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: CHAIN_ID,
    query: { enabled: Boolean(address && usdc), refetchInterval: 8000 },
  })
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract()
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash, chainId: CHAIN_ID })

  const parsed = useMemo(() => {
    try {
      const a = parseAmount(CHAIN_ID, amount)
      return a.raw > 0n ? a : null
    } catch (e) {
      if (e instanceof AmountError) return null
      return null
    }
  }, [amount])

  const decimals = usdcDecimalsFor(CHAIN_ID)
  const balanceAmount = balance !== undefined ? Amount.fromRaw(balance, decimals) : undefined
  const insufficient = parsed && balanceAmount ? parsed.gt(balanceAmount) : false
  const wrongChain = isConnected && chainId !== CHAIN_ID
  const busy = isPending || confirming
  const errorText = error ? friendlyError(error) : null

  const send = () => {
    if (!usdc || !recipient || !parsed) return
    reset()
    writeContract({
      address: usdc.address as Address,
      abi: erc20Abi,
      functionName: 'transfer',
      args: [recipient, parsed.raw],
      chainId: CHAIN_ID,
    })
  }

  let cta: React.ReactNode = `Send ${amount || '0'} USDC`
  if (isPending) cta = <span className="flex items-center justify-center gap-2"><Loader2 className="size-4 animate-spin" /> Confirm in wallet...</span>
  else if (confirming) cta = <span className="flex items-center justify-center gap-2"><Loader2 className="size-4 animate-spin" /> Confirming on Arc Testnet...</span>
  else if (wrongChain) cta = switching ? 'Switching...' : 'Switch to Arc Testnet'

  return (
    <section className="glass rounded-3xl p-5 sm:p-6" aria-label="Tip in USDC">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="display text-2xl font-bold" style={{ color: 'var(--ink)' }}>
            Say thanks in USDC
          </h2>
          <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
            Enjoyed the reel? Send a tip to {PROFILE.name} on Arc Testnet.
          </p>
        </div>
        <TokenUSDC variant="branded" size={36} />
      </div>

      {!recipient ? (
        <div className="glass-inner mt-4 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--ink)' }}>
            <AlertCircle className="size-4" /> Tip address not set
          </div>
          <p className="mt-1 text-xs text-pretty" style={{ color: 'var(--muted)' }}>
            Add <span className="mono">VITE_TIP_RECIPIENT=0xYourAddress</span> to <span className="mono">.env</span> and restart the dev server so tips go to you. Until then you can try the flow by tipping your own wallet.
          </p>
          <div className="mt-3">
            {isConnected ? (
              <button
                onClick={() => setPreviewSelf(true)}
                className="min-h-11 rounded-xl px-4 text-sm font-semibold text-white"
                style={{ background: 'var(--accent)' }}
              >
                Preview with my wallet
              </button>
            ) : (
              <ConnectKitButton />
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                onClick={() => setAmount(p)}
                className="min-h-11 flex-1 rounded-xl px-3 text-sm font-semibold tabular-nums transition-transform active:scale-[0.98]"
                style={{
                  background: amount === p ? 'var(--accent)' : 'var(--surface-muted)',
                  color: amount === p ? '#fff' : 'var(--ink)',
                }}
              >
                ${p}
              </button>
            ))}
          </div>

          <div className="glass-inner mt-3 rounded-2xl p-4">
            <input
              inputMode="decimal"
              aria-label="Tip amount in USDC"
              value={amount}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.]/g, '')
                if (v === '' || /^\d*\.?\d*$/.test(v)) setAmount(v)
              }}
              placeholder="0.00"
              className="display w-full bg-transparent text-4xl font-bold tabular-nums outline-none"
              style={{ color: 'var(--ink)' }}
            />
            <div className="mt-2 flex items-center justify-between text-xs" style={{ color: 'var(--subtle)' }}>
              <span>USDC</span>
              <span className="tabular-nums">
                {isConnected ? (balanceAmount ? `Balance: ${balanceAmount.toFixed(2)}` : 'Loading balance...') : 'Connect to see balance'}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
            <span>To</span>
            <span className="mono">{short(recipient)}</span>
          </div>

          <div className="mt-4">
            {!isConnected ? (
              <ConnectKitButton.Custom>
                {({ show }) => (
                  <button onClick={show} className="min-h-12 w-full rounded-2xl text-sm font-semibold text-white" style={{ background: 'var(--accent)' }}>
                    Connect wallet to tip
                  </button>
                )}
              </ConnectKitButton.Custom>
            ) : (
              <button
                disabled={busy || switching || (!wrongChain && (!parsed || insufficient))}
                onClick={() => (wrongChain ? switchChain({ chainId: CHAIN_ID }) : send())}
                className="min-h-12 w-full rounded-2xl text-sm font-semibold text-white transition-all hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                style={{ background: 'var(--accent)' }}
              >
                {cta}
              </button>
            )}
          </div>

          {insufficient && !errorText && (
            <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>
              Not enough USDC. Use Get test USDC in the Arc Studio sidebar.
            </p>
          )}
          {errorText && (
            <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>
              {errorText}
            </p>
          )}
          {isSuccess && hash && (
            <div className="glass-inner mt-3 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--success)' }}>
                <Check className="size-4" /> Tip sent. Thank you.
              </div>
              <a
                href={buildTxExplorerUrl(CHAIN_ID, hash)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold"
                style={{ color: 'var(--accent-hover)' }}
              >
                View on explorer <ExternalLink className="size-3" />
              </a>
            </div>
          )}
        </>
      )}
    </section>
  )
}
