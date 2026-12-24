import { ENS_TUNNELING_BATCH_GATEWAY } from 'uniswap/src/features/ens/constants'
import type { JsonRpcProvider } from '~/chains'

/** Selector for the ENS resolver's `contenthash(bytes32)` */
const CONTENTHASH_SELECTOR = '0xbc1c58d1'

/**
 * Fetches the raw (still encoded) contenthash for an ENS name on mainnet.
 *
 * `provider.getResolver` is patched to go through the ENS Universal Resolver, see patches/@ethersproject%2Fproviders@5.7.2.patch
 * @param ensName to resolve
 * @param provider provider to use to fetch the data
 */
export async function resolveENSContentHash(ensName: string, provider: JsonRpcProvider): Promise<string> {
  // Set ENS V2 tunneling batch gateway for CCIP-read tunneling for universal resolver
  const withTunnel = provider as JsonRpcProvider & {
    setTunnelingBatchGateways?: (urls: string[]) => void
  }
  withTunnel.setTunnelingBatchGateways?.([ENS_TUNNELING_BATCH_GATEWAY])

  const resolver = await provider.getResolver(ensName)
  if (!resolver) {
    throw new Error(`No ENS resolver found for: ${ensName}`)
  }

  // `getContentHash` returns a decoded URI and rejects DNSLink-style ipns hashes, which `contenthashToUri` supports.
  // `_fetchBytes` returns the raw bytes, and handles wildcard resolvers and CCIP-read.
  const contentHash = await resolver._fetchBytes(CONTENTHASH_SELECTOR)
  if (!contentHash) {
    throw new Error(`No contenthash found for: ${ensName}`)
  }
  return contentHash
}
