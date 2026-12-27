<script>
  let { blocks } = $props()
</script>

{#each $blocks as block (block.key)}
  <pre dir="auto">{block.raw}</pre>
{/each}
