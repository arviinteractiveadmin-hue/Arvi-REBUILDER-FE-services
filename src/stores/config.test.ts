import { beforeEach, describe, expect, it } from 'vitest'
import { defaultStoreConfig, defaultStoreConfigs, defaultTheme } from '../config/defaults'
import { useConfigStore } from '.'

describe('configuration store', () => {
  beforeEach(() => useConfigStore.setState({ store: defaultStoreConfig, stores: defaultStoreConfigs, theme: defaultTheme, themeDraft: defaultTheme }))

  it('updates storefront configuration and publishes theme drafts', () => {
    useConfigStore.getState().updateStore({ name: 'New Tenant Store' })
    useConfigStore.getState().updateThemeDraft({ primary: '#010203' })
    expect(useConfigStore.getState().theme.primary).toBe(defaultTheme.primary)
    useConfigStore.getState().publishTheme()
    expect(useConfigStore.getState().store.name).toBe('New Tenant Store')
    expect(useConfigStore.getState().theme.primary).toBe('#010203')
  })

  it('keeps settings isolated when switching between stores', () => {
    useConfigStore.getState().updateStore({ name: 'Fashion Store' })
    useConfigStore.getState().selectStore('store-2')
    useConfigStore.getState().updateStore({ name: 'Electronics Store' })

    expect(useConfigStore.getState().store.name).toBe('Electronics Store')
    useConfigStore.getState().selectStore('store-1')
    expect(useConfigStore.getState().store.name).toBe('Fashion Store')
  })
})
