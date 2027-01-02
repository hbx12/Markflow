import React from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { Camera, CloudUpload, createIconRenderer } from '@markflowjs/react/icons'

const renderIcon = createIconRenderer([Camera, CloudUpload])
const doc = parseDocument(`:icon[camera, Photo]: Ready

~~~diagram
{"title":"Upload","direction":"horizontal","nodes":[{"id":"a","label":"Photo","icon":"camera"},{"id":"b","label":"Cloud","icon":"cloud-upload"}],"edges":[{"from":"a","to":"b"}]}
~~~`)

export function Icons() {
  return <Markflow document={doc} renderIcon={renderIcon} />
}
