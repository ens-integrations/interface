import { ENS_TUNNELING_BATCH_GATEWAY } from 'uniswap/src/features/ens/constants'
import type { JsonRpcProvider } from '~/chains'
import { resolveENSContentHash } from '~/lib/utils/resolveENSContentHash'

const CONTENTHASH = '0xe3010170122013e051d1cfff20606de36845d4fe28deb9861a319a5bc8596fa4e610e8803918'

function mockProvider(resolver: { _fetchBytes: () => Promise<string | null> } | null) {
  const provider = {
    setTunnelingBatchGateways: vi.fn(),
    getResolver: vi.fn().mockResolvedValue(resolver),
  }
  return { mocks: provider, provider: provider as unknown as JsonRpcProvider }
}

describe('resolveENSContentHash', () => {
  it('returns the raw contenthash from the resolver found by the provider', async () => {
    const _fetchBytes = vi.fn().mockResolvedValue(CONTENTHASH)
    const { mocks, provider } = mockProvider({ _fetchBytes })

    await expect(resolveENSContentHash('example.eth', provider)).resolves.toBe(CONTENTHASH)
    expect(mocks.setTunnelingBatchGateways).toHaveBeenCalledWith([ENS_TUNNELING_BATCH_GATEWAY])
    expect(mocks.getResolver).toHaveBeenCalledWith('example.eth')
    expect(_fetchBytes).toHaveBeenCalledWith('0xbc1c58d1')
  })

  it('throws when the name has no resolver', async () => {
    const { provider } = mockProvider(null)
    await expect(resolveENSContentHash('example.eth', provider)).rejects.toThrow('No ENS resolver found')
  })

  it('throws when the resolver has no contenthash', async () => {
    const { provider } = mockProvider({ _fetchBytes: () => Promise.resolve(null) })
    await expect(resolveENSContentHash('example.eth', provider)).rejects.toThrow('No contenthash found')
  })
})
