<!-- @component A form that keeps what you filled in and says what went wrong. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLFormAttributes } from 'svelte/elements';
	import { applyAction, enhance, type SubmitFunction } from '$app/forms';
	import { refreshAll } from '$app/navigation';

	type Props = HTMLFormAttributes & {
		/** Changes what is sent, or gives the reason why that is not possible. */
		prepare?: (formData: FormData) => Promise<string | undefined>;
		onsaved?: () => void;
		onfailed?: () => void;
		children: Snippet;
	};
	let { prepare, onsaved, onfailed, children, ...rest }: Props = $props();

	let isBusy = $state(false);
	let problem = $state<string>();

	const submit: SubmitFunction = async ({ formData, cancel }) => {
		if (isBusy) return cancel();

		isBusy = true;
		problem = await prepare?.(formData);
		if (problem) {
			isBusy = false;
			return cancel();
		}

		return async ({ result, formElement }) => {
			// A redirect counts from this page, so whoever left it meanwhile only gets fresh data.
			if (result.type === 'error') problem = result.error.message;
			else if (result.type === 'redirect' && formElement.isConnected) await applyAction(result);
			else await refreshAll();

			isBusy = false;
			if (problem) onfailed?.();
			else onsaved?.();
		};
	};
</script>

<form method="POST" aria-busy={isBusy} {...rest} {@attach enhance(submit)}>
	{@render children()}
	{#if problem}
		<p role="alert" class="font-semibold text-alarm">{problem}</p>
	{/if}
</form>
