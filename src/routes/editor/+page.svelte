<script lang="ts">
  import PuzzleEditor from '$lib/components/editor/PuzzleEditor.svelte';
  import BoardPage from '$lib/components/board/BoardPage.svelte';
</script>

<div class="editor-page">
  <BoardPage back={{ href: '/study', label: 'Back to study' }}>
    <PuzzleEditor />
  </BoardPage>
</div>

<style>
  /* The editor's controls are long: on screens too narrow for the sidebar
     beside the board, let the page scroll instead of clipping them
     (BoardPage never scrolls while it holds a board) */
  @media (max-width: 899px) {
    .editor-page :global(main.board-page:has(.board-layout)) {
      height: auto;
      overflow: visible;
    }
  }
</style>
