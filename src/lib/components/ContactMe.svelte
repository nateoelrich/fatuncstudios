<script lang="ts">
	/**
	 * Contact block for a statically hosted page: there's no backend to POST to,
	 * so the form composes a prefilled mailto instead of submitting anywhere.
	 * The raw address stays visible for anyone who'd rather just email directly.
	 *
	 * Styling reads the studio CSS variables when rendered inside the studio
	 * layout, and falls back to the same palette elsewhere.
	 */
	interface Props {
		email: string;
		heading?: string;
		blurb?: string;
		/** Prepended to the email subject, e.g. "Fat Unc Studios". */
		subjectPrefix?: string;
		/** Options for the "what's this about" picker. */
		topics?: string[];
	}

	let { email, heading = 'Contact', blurb = '', subjectPrefix = '', topics = [] }: Props = $props();

	let name = $state('');
	let message = $state('');

	// Defaults to the first topic until the visitor picks another one.
	let chosenTopic = $state('');
	const topic = $derived(chosenTopic || topics[0] || '');

	const subject = $derived([subjectPrefix, topic || 'Hello'].filter(Boolean).join(' — '));

	const body = $derived([message.trim(), name.trim() ? `\n\n— ${name.trim()}` : ''].join(''));

	const mailtoHref = $derived(
		`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
	);

	// Nothing to send yet — keep the button inert rather than opening an empty draft.
	const isEmpty = $derived(message.trim() === '');
</script>

<div class="contact-me">
	<div class="contact-me-label">{heading}</div>

	{#if blurb}
		<p class="contact-me-blurb">{blurb}</p>
	{/if}

	<a class="contact-me-address" href={`mailto:${email}`}>{email}</a>

	<form class="contact-me-form" onsubmit={(e) => e.preventDefault()}>
		<label class="field">
			<span class="field-label">Name / Band</span>
			<input class="field-input" type="text" bind:value={name} autocomplete="name" />
		</label>

		{#if topics.length}
			<label class="field">
				<span class="field-label">What's this about</span>
				<select
					class="field-input"
					value={topic}
					onchange={(e) => (chosenTopic = e.currentTarget.value)}
				>
					{#each topics as option (option)}
						<option value={option}>{option}</option>
					{/each}
				</select>
			</label>
		{/if}

		<label class="field">
			<span class="field-label">Message</span>
			<textarea class="field-input" rows="5" bind:value={message}></textarea>
		</label>

		<a
			class="contact-me-submit"
			class:is-disabled={isEmpty}
			href={isEmpty ? undefined : mailtoHref}
			aria-disabled={isEmpty}
		>
			{isEmpty ? 'Write a message first' : 'Open in email'}
		</a>

		<p class="contact-me-note">
			Opens your own mail app with the message filled in — nothing is sent from this page.
		</p>
	</form>
</div>

<style>
	.contact-me {
		background: var(--studio-gray, #2a2a2a);
		border: 3px solid var(--studio-yellow, #ffed00);
		padding: 2rem;
		box-shadow: 6px 6px 0 var(--studio-black, #0a0a0a);
		color: var(--studio-white, #ffffff);
	}

	.contact-me-label {
		font-family: var(--font-condensed, 'Arial Narrow', sans-serif);
		font-size: 1.2rem;
		font-weight: 700;
		color: var(--studio-yellow, #ffed00);
		text-transform: uppercase;
		letter-spacing: 2px;
		margin-bottom: 0.5rem;
	}

	.contact-me-blurb {
		margin: 0 0 1.25rem;
		line-height: 1.6;
	}

	.contact-me-address {
		display: inline-block;
		font-size: 1.25rem;
		font-weight: 500;
		color: var(--studio-white, #ffffff);
		text-decoration: underline;
		text-decoration-color: var(--studio-red, #ff0040);
		text-decoration-thickness: 3px;
		text-underline-offset: 4px;
		word-break: break-all;
	}

	.contact-me-address:hover {
		color: var(--studio-yellow, #ffed00);
	}

	.contact-me-form {
		display: grid;
		gap: 1.25rem;
		margin-top: 2rem;
	}

	.field {
		display: grid;
		gap: 0.4rem;
	}

	.field-label {
		font-family: var(--font-condensed, 'Arial Narrow', sans-serif);
		font-size: 1rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 1.5px;
		color: var(--studio-white, #ffffff);
	}

	.field-input {
		width: 100%;
		background: var(--studio-dark-gray, #1a1a1a);
		border: 3px solid var(--studio-white, #ffffff);
		padding: 0.75rem 1rem;
		font-family: inherit;
		font-size: 1rem;
		color: var(--studio-white, #ffffff);
		border-radius: 0;
	}

	.field-input:focus {
		outline: none;
		border-color: var(--studio-yellow, #ffed00);
		box-shadow: 4px 4px 0 var(--studio-black, #0a0a0a);
	}

	textarea.field-input {
		resize: vertical;
	}

	.contact-me-submit {
		display: block;
		background: var(--studio-red, #ff0040);
		color: var(--studio-white, #ffffff);
		padding: 1rem 1.5rem;
		font-family: var(--font-condensed, 'Arial Narrow', sans-serif);
		font-size: 1.35rem;
		font-weight: 700;
		text-align: center;
		text-decoration: none;
		text-transform: uppercase;
		letter-spacing: 2px;
		border: 4px solid var(--studio-white, #ffffff);
		box-shadow: 6px 6px 0 var(--studio-black, #0a0a0a);
		transition: all 0.2s ease;
	}

	.contact-me-submit:hover {
		transform: translate(-2px, -2px);
		box-shadow: 8px 8px 0 var(--studio-black, #0a0a0a);
	}

	.contact-me-submit.is-disabled {
		background: var(--studio-dark-gray, #1a1a1a);
		border-color: var(--studio-light-gray, #666);
		color: var(--studio-light-gray, #666);
		cursor: not-allowed;
		pointer-events: none;
		box-shadow: none;
	}

	.contact-me-note {
		margin: 0;
		font-size: 0.9rem;
		line-height: 1.5;
		color: var(--studio-light-gray, #666);
	}
</style>
