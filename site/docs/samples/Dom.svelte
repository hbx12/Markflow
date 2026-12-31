<script>
  import { mountMarkdown } from '@markflowjs/core/dom'
  let root
  let render
  export function draw(doc) {
    render ??= mountMarkdown(root)
    render(doc)
  }
</script>
<div bind:this={root}></div>
