<script lang="ts">
	import { COMB_SIGN, opName, parse, type Node } from '$lib/math/combined';

	/**
	 * An expression as written. With `pick`, every operation sign is a 44 px button named for screen readers
	 * («la multiplicación 2 × 6»). The `under` operation is underlined end to end with a solid line (and, if it was
	 * picked, its button gets a ✓): never a colour alone. Screen readers hear «subrayada» on it too.
	 */
	let {
		expr,
		under = null,
		pick = false,
		picked = $bindable(null),
		locked = false
	}: { expr: string; under?: number | null; pick?: boolean; picked?: number | null; locked?: boolean } = $props();

	const tree = $derived(parse(expr));
</script>

{#snippet node(n: Node)}
	{#if 'num' in n}<span class="num">{n.num}</span>{:else}<span class={['op', { under: under === n.id }]}>
			{#if n.paren}<span class="par">(</span>{/if}{@render node(n.left)}{#if pick}<button
					class={['btn', 'sign', { ticked: picked === n.id }]}
					aria-label={`${opName(expr, n.id)}${under === n.id ? ', subrayada' : ''}`}
					aria-pressed={picked === n.id}
					disabled={locked}
					onclick={() => (picked = n.id)}
				>
					{COMB_SIGN[n.op]}{#if picked === n.id}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
				</button>{:else}<span class="sign">{COMB_SIGN[n.op]}</span>{/if}{@render node(n.right)}{#if n.paren}<span class="par">)</span>{/if}
		</span>{/if}
{/snippet}

{#if pick}
	<p class="expr">{@render node(tree)}</p>
{:else}
	<p class="expr" aria-hidden="true">{@render node(tree)}</p>
	<p class="sr">{expr}{under === null ? '' : `. Subrayada: ${opName(expr, under)}.`}</p>
{/if}

<style>
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.expr {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		font-family: var(--digits);
		font-size: var(--expr-size, clamp(1.6rem, 7cqi, 2.6rem));
		line-height: 1.2;
	}
	.op {
		display: inline-flex;
		align-items: center;
		padding-bottom: 0.15em;
		border-bottom: 4px solid transparent;
	}
	/* The underline is a real line under the whole operation, not a colour. */
	.op.under {
		border-bottom-color: var(--ink);
		background: #fff6cc;
	}
	.num,
	.par {
		padding: 0 0.08em;
		line-height: 1;
	}
	span.sign {
		padding: 0 0.25em;
	}
	button.sign {
		position: relative;
		min-width: 48px;
		min-height: 48px;
		margin: 0 0.15em;
		padding: 0 0.2em;
		font-family: var(--digits);
		font-size: 1em;
		line-height: 1;
	}
	.ticked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.tick {
		position: absolute;
		top: -0.7rem;
		right: -0.7rem;
		display: grid;
		place-items: center;
		width: 1.4rem;
		height: 1.4rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-family: var(--body, inherit);
		font-size: 0.9rem;
		line-height: 1;
	}
	@media (max-height: 500px) {
		.expr {
			font-size: var(--expr-size, 1.6rem);
		}
		button.sign {
			min-width: 44px;
			min-height: 44px;
		}
	}
</style>
