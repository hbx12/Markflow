import React, { useState } from 'react'
import { Markflow } from '@markflowjs/react'

export function Receipt({ document, allowed, onConfirm }) {
  const [status, set] = useState('idle')
  async function confirm() {
    if (!allowed || status === 'pending' || status === 'done') return
    set('pending')
    try {
      await onConfirm()
      set('done')
    } catch {
      set('failed')
    }
  }
  return <>
    <Markflow document={document} />
    {allowed && <button type="button" onClick={confirm}
      disabled={status === 'pending' || status === 'done'}>
      {status === 'failed' ? 'Retry' : 'Confirm'}
    </button>}
    <output>{status}</output>
  </>
}
