import React from 'react'
import katex from 'katex'
import { MathView } from '@markflowjs/react/math'

export default function Formula(props) {
  return <MathView {...props} engine={katex}/>
}
