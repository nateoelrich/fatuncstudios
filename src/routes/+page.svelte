<script lang="ts">
	import { studioInfo, booking, bookingIsLive, bookingEmbedUrlFor } from '$lib/data/studio';
	import SEO from '$lib/components/SEO.svelte';
	import ContactMe from '$lib/components/ContactMe.svelte';
	import SamplePlayer from '$lib/components/SamplePlayer.svelte';

	// Which booking type's embedded calendar is open. Only one at a time so the
	// iframe doesn't double the page height on mobile.
	let openEmbed = $state<string | null>(null);

	const toggleEmbed = (id: string) => (openEmbed = openEmbed === id ? null : id);

	const mailtoFor = (subject: string) =>
		`mailto:${booking.calendarEmail}?subject=${encodeURIComponent(subject)}`;

	const photos = studioInfo.gallery.images;

	// Index of the photo blown up over the page, or null when the grid is just a
	// grid. Kept as an index rather than the photo itself so the arrows can walk
	// the list without searching it.
	let lightboxIndex = $state<number | null>(null);

	const openPhoto = (index: number) => (lightboxIndex = index);
	const closePhoto = () => (lightboxIndex = null);

	// Wraps at both ends, so holding an arrow key never dead-ends on the last shot.
	const stepPhoto = (delta: number) => {
		if (lightboxIndex === null) return;
		lightboxIndex = (lightboxIndex + delta + photos.length) % photos.length;
	};

	const onKeydown = (event: KeyboardEvent) => {
		if (lightboxIndex === null) return;
		if (event.key === 'Escape') closePhoto();
		else if (event.key === 'ArrowRight') stepPhoto(1);
		else if (event.key === 'ArrowLeft') stepPhoto(-1);
		else return;
		// Only swallow the keys we actually handled — Tab and the rest stay normal.
		event.preventDefault();
	};
</script>

<svelte:window onkeydown={onKeydown} />

<SEO
	title="Fat Unc Studios | Recording Studio"
	description="A DIY recording and rehearsal space for people building their own scene. Rehearsal with full backline and production time, pay what you can."
/>

<div class="studio-page">
	<!-- Hero Section -->
	<section class="hero-section">
		<div class="hero-content">
			<div class="hero-badge">EST. 2026</div>
			<h1 class="hero-title">
				<span class="title-fat">FAT UNC</span>
				<span class="title-studios">STUDIOS</span>
			</h1>
			<p class="hero-tagline">{studioInfo.tagline}</p>
			<p class="hero-description">{studioInfo.description}</p>
			<div class="hero-cta">
				<a href="#book" class="cta-button">BOOK NOW</a>
				<a href="#rates" class="cta-button-secondary">VIEW RATES</a>
			</div>
		</div>
		<div class="hero-background-pattern"></div>
	</section>

	<!-- Refined Mission Section -->
	<section class="refined-mission-section">
		<div class="container">
			<div class="refined-mission-box">
				<div class="refined-mission-label">Mission Statement</div>
				<p class="refined-mission-text">{studioInfo.mission.statement}</p>
			</div>
		</div>
	</section>

	<!-- Manifesto Section -->
	<section class="mission-section">
		<div class="container">
			<div class="mission-content">
				<h2 class="section-title">MANIFESTO</h2>
				<div class="mission-statement">
					Nobody is coming to discover you. If the scene you want doesn't exist, build it. Fat Unc
					Studios is a scrappy, DIY recording and rehearsal space for people who got tired of
					waiting — for a label, a booker, a venue, a cosign. We are not here for perfect takes. We
					are here for honest ones. The gear is already set up. The backline is ours. Pay what you
					can, and never apologize for what that is. We build sessions rooted in respect,
					experimentation, and showing up for each other. Fewer rules. Fewer middlemen. More songs
					that exist. Raw over polished. Loud over marketable. Ours over theirs.
				</div>
			</div>
		</div>
	</section>

	<!-- Rates Section -->
	<section id="rates" class="rates-section">
		<div class="container">
			<h2 class="section-title">RATES</h2>
			<div class="rates-grid">
				{#each studioInfo.rates as rate (rate.type)}
					<div class="rate-card">
						<div class="rate-type">{rate.type}</div>
						<div class="rate-price">{rate.price}</div>
						<div class="rate-description">{rate.description}</div>
					</div>
				{/each}
			</div>
			<p class="rates-note">{studioInfo.ratesNote}</p>
		</div>
	</section>

	<!-- Equipment Section -->
	<section id="gear" class="equipment-section">
		<div class="container">
			<h2 class="section-title">EQUIPMENT</h2>
			<div class="equipment-grid">
				{#each studioInfo.equipment as equipmentGroup (equipmentGroup.category)}
					<div class="equipment-card">
						<h3 class="equipment-category">{equipmentGroup.category}</h3>
						<ul class="equipment-list">
							{#each equipmentGroup.items as item (item)}
								<li>{item}</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- Gallery Section -->
	<section id="gallery" class="gallery-section">
		<div class="container">
			<h2 class="section-title">THE SPACE</h2>
			<div class="gallery-grid">
				{#each photos as photo, index (photo.src)}
					<button
						class="gallery-item {photo.orientation}"
						onclick={() => openPhoto(index)}
						aria-label={`View photo: ${photo.caption}`}
					>
						<img src={photo.thumb} alt={photo.alt} loading="lazy" decoding="async" />
						<span class="gallery-caption">{photo.caption}</span>
					</button>
				{/each}
			</div>
		</div>
	</section>

	<!-- Samples Section -->
	<section id="samples" class="samples-section">
		<div class="container">
			<h2 class="section-title">LISTEN</h2>
			<p class="samples-intro">
				Tracks cut in this room. Rough mixes, honest takes — this is what walking out of a session
				here sounds like.
			</p>
			<SamplePlayer tracks={studioInfo.samples.tracks} />
		</div>
	</section>

	<!-- Booking Section -->
	<section id="book" class="booking-section">
		<div class="container">
			<h2 class="section-title">BOOK TIME</h2>

			{#if !bookingIsLive}
				<p class="booking-pending">{booking.pendingMessage}</p>
			{/if}

			<div class="booking-grid">
				{#each booking.options as option (option.id)}
					<div class="booking-card">
						<div class="booking-type">{option.label}</div>
						<p class="booking-blurb">{option.blurb}</p>
						<ul class="booking-includes">
							{#each option.includes as item (item)}
								<li>{item}</li>
							{/each}
						</ul>

						{#if bookingIsLive}
							<button class="booking-button" onclick={() => toggleEmbed(option.id)}>
								{openEmbed === option.id ? 'HIDE CALENDAR' : 'SEE OPEN TIMES'}
							</button>
							{#if openEmbed === option.id}
								<div class="booking-embed">
									<iframe
										src={bookingEmbedUrlFor(option)}
										title={`${option.label} booking calendar`}
										loading="lazy"
										referrerpolicy="no-referrer-when-downgrade"
									></iframe>
								</div>
							{/if}
						{:else}
							<a class="booking-button" href={mailtoFor(option.emailSubject)}> EMAIL TO BOOK </a>
							<div class="booking-stub-note">Calendar link coming soon</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- Contact Section -->
	<section id="contact" class="contact-section">
		<div class="container">
			<h2 class="section-title">FIND US</h2>
			<div class="contact-content">
				<div class="contact-column">
					<div class="contact-info">
						<div class="contact-item">
							<div class="contact-label">EMAIL</div>
							<a class="contact-value contact-link" href={`mailto:${studioInfo.contact.email}`}>
								{studioInfo.contact.email}
							</a>
						</div>
						<div class="contact-item">
							<div class="contact-label">PHONE</div>
							<a
								class="contact-value contact-link"
								href={`tel:${studioInfo.contact.phone.replace(/[^0-9+]/g, '')}`}
							>
								{studioInfo.contact.phone}
							</a>
						</div>
						{#if studioInfo.contact.location}
							<div class="contact-item">
								<div class="contact-label">LOCATION</div>
								<div class="contact-value">{studioInfo.contact.location}</div>
							</div>
						{/if}
					</div>

					<div class="contact-socials">
						<div class="contact-label">FOLLOW US</div>
						{#if studioInfo.contact.socials.length > 0}
							<ul class="socials-list">
								{#each studioInfo.contact.socials as social (social.url)}
									<li>
										<a href={social.url} target="_blank" rel="noopener noreferrer">
											<span class="social-label">{social.label}</span>
											<span class="social-handle">{social.handle}</span>
										</a>
									</li>
								{/each}
							</ul>
						{:else}
							<div class="socials-placeholder">
								<p>Social links coming soon...</p>
							</div>
						{/if}
					</div>
				</div>

				<ContactMe
					email={studioInfo.contact.email}
					heading="Say hi"
					blurb="Questions, gear requests, or you just want to come see the room — send it here."
					subjectPrefix="Fat Unc Studios"
					topics={[
						'Booking a rehearsal',
						'Booking production time',
						'Visiting the space',
						'Something else'
					]}
				/>
			</div>
		</div>
	</section>
</div>

{#if lightboxIndex !== null}
	{@const photo = photos[lightboxIndex]}
	<!--
		Rendered outside .studio-page so the fixed overlay isn't trapped by any
		transform or stacking context the page sections set up.
	-->
	<div class="lightbox">
		<!-- The backdrop is a real button so clicking off the photo closes it. -->
		<button class="lightbox-backdrop" onclick={closePhoto} aria-label="Close photo"></button>

		<div class="lightbox-frame" role="dialog" aria-modal="true" aria-label={photo.caption}>
			<img src={photo.src} alt={photo.alt} />
			<div class="lightbox-bar">
				<span class="lightbox-caption">{photo.caption}</span>
				<span class="lightbox-count">{lightboxIndex + 1} / {photos.length}</span>
			</div>
		</div>

		<button class="lightbox-close" onclick={closePhoto} aria-label="Close photo">&times;</button>
		<button class="lightbox-nav prev" onclick={() => stepPhoto(-1)} aria-label="Previous photo">
			&#8249;
		</button>
		<button class="lightbox-nav next" onclick={() => stepPhoto(1)} aria-label="Next photo">
			&#8250;
		</button>
	</div>
{/if}

<style>
	/* CSS Variables for Studio Theme */
	.studio-page {
		--studio-red: #ff0040;
		--studio-black: #0a0a0a;
		--studio-dark-gray: #1a1a1a;
		--studio-gray: #2a2a2a;
		--studio-light-gray: #666;
		--studio-white: #ffffff;
		--studio-yellow: #ffed00;

		--font-display: 'Bebas Neue', 'Arial Black', sans-serif;
		--font-condensed: 'Barlow Condensed', 'Arial Narrow', sans-serif;
		--font-body: 'Rubik', sans-serif;

		background: var(--studio-black);
		color: var(--studio-white);
		font-family: var(--font-body);
	}

	/* Hero Section */
	.hero-section {
		position: relative;
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		background: linear-gradient(135deg, var(--studio-black) 0%, var(--studio-dark-gray) 100%);
		border-bottom: 6px solid var(--studio-red);
	}

	.hero-content {
		position: relative;
		z-index: 2;
		text-align: center;
		padding: 2rem;
		max-width: 1200px;
	}

	.hero-badge {
		display: inline-block;
		background: var(--studio-red);
		color: var(--studio-white);
		padding: 0.5rem 1.5rem;
		font-family: var(--font-condensed);
		font-weight: 700;
		font-size: 1rem;
		letter-spacing: 3px;
		transform: rotate(-2deg);
		margin-bottom: 2rem;
		border: 3px solid var(--studio-white);
		box-shadow: 4px 4px 0 var(--studio-black);
	}

	.hero-title {
		margin: 0;
		line-height: 0.85;
	}

	.title-fat {
		display: block;
		font-family: var(--font-display);
		font-size: clamp(4rem, 15vw, 12rem);
		color: var(--studio-white);
		text-shadow:
			4px 4px 0 var(--studio-red),
			8px 8px 0 rgba(0, 0, 0, 0.5);
		letter-spacing: 0.02em;
	}

	.title-studios {
		display: block;
		font-family: var(--font-display);
		font-size: clamp(3rem, 12vw, 10rem);
		color: var(--studio-yellow);
		text-shadow:
			3px 3px 0 var(--studio-black),
			6px 6px 0 rgba(255, 0, 64, 0.5);
		letter-spacing: 0.05em;
	}

	.hero-tagline {
		font-family: var(--font-condensed);
		font-size: clamp(1.5rem, 4vw, 2.5rem);
		font-weight: 700;
		color: var(--studio-red);
		text-transform: uppercase;
		letter-spacing: 2px;
		margin: 2rem 0 1rem;
		transform: rotate(-1deg);
	}

	.hero-description {
		font-size: clamp(1rem, 2.5vw, 1.5rem);
		color: var(--studio-light-gray);
		max-width: 600px;
		margin: 0 auto 3rem;
		line-height: 1.6;
	}

	.hero-cta {
		display: flex;
		gap: 1.5rem;
		justify-content: center;
		flex-wrap: wrap;
	}

	.cta-button {
		display: inline-block;
		background: var(--studio-red);
		color: var(--studio-white);
		padding: 1rem 3rem;
		font-family: var(--font-condensed);
		font-size: 1.5rem;
		font-weight: 700;
		text-decoration: none;
		text-transform: uppercase;
		letter-spacing: 2px;
		border: 4px solid var(--studio-white);
		box-shadow: 6px 6px 0 var(--studio-black);
		transition: all 0.2s ease;
		transform: rotate(-1deg);
	}

	.cta-button:hover {
		transform: rotate(-1deg) translate(-2px, -2px);
		box-shadow: 8px 8px 0 var(--studio-black);
	}

	.cta-button-secondary {
		display: inline-block;
		background: transparent;
		color: var(--studio-yellow);
		padding: 1rem 3rem;
		font-family: var(--font-condensed);
		font-size: 1.5rem;
		font-weight: 700;
		text-decoration: none;
		text-transform: uppercase;
		letter-spacing: 2px;
		border: 4px solid var(--studio-yellow);
		box-shadow: 6px 6px 0 var(--studio-black);
		transition: all 0.2s ease;
		transform: rotate(1deg);
	}

	.cta-button-secondary:hover {
		transform: rotate(1deg) translate(-2px, -2px);
		box-shadow: 8px 8px 0 var(--studio-black);
		background: var(--studio-yellow);
		color: var(--studio-black);
	}

	.hero-background-pattern {
		position: absolute;
		inset: 0;
		opacity: 0.03;
		background-image: repeating-linear-gradient(
			45deg,
			transparent,
			transparent 10px,
			var(--studio-white) 10px,
			var(--studio-white) 20px
		);
		pointer-events: none;
	}

	/* Container */
	.container {
		max-width: 1400px;
		margin: 0 auto;
		padding: 4rem 2rem;
	}

	/* Section Titles */
	.section-title {
		font-family: var(--font-display);
		font-size: clamp(3rem, 8vw, 6rem);
		text-align: center;
		margin: 0 0 3rem;
		color: var(--studio-white);
		text-shadow: 4px 4px 0 var(--studio-red);
		letter-spacing: 0.02em;
		text-transform: uppercase;
	}

	/* Mission Section */
	.mission-section {
		background: var(--studio-dark-gray);
		border-top: 4px solid var(--studio-red);
		border-bottom: 4px solid var(--studio-red);
	}

	.mission-content {
		max-width: 900px;
		margin: 0 auto;
	}

	.mission-statement {
		background: var(--studio-gray);
		padding: 3rem;
		border: 3px solid var(--studio-red);
		box-shadow: 8px 8px 0 var(--studio-black);
		transform: rotate(-0.5deg);
		font-family: var(--font-condensed);
		font-size: clamp(0.95rem, 2vw, 1.2rem);
		font-weight: 400;
		line-height: 1.8;
		color: var(--studio-white);
		white-space: pre-line;
	}

	/* Refined Mission Section */
	.refined-mission-section {
		background: var(--studio-black);
		border-top: 4px solid var(--studio-yellow);
		border-bottom: 4px solid var(--studio-yellow);
	}

	.refined-mission-box {
		max-width: 900px;
		margin: 0 auto;
		background: var(--studio-dark-gray);
		border: 4px solid var(--studio-yellow);
		padding: 3rem;
		position: relative;
		box-shadow: 12px 12px 0 var(--studio-gray);
	}

	.refined-mission-label {
		position: absolute;
		top: -1.5rem;
		left: 2rem;
		background: var(--studio-red);
		color: var(--studio-white);
		font-family: var(--font-condensed);
		font-size: 1.2rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 2px;
		padding: 0.5rem 1.5rem;
		border: 3px solid var(--studio-yellow);
		box-shadow: 4px 4px 0 var(--studio-black);
		transform: rotate(-2deg);
	}

	.refined-mission-text {
		font-family: var(--font-body);
		font-size: clamp(1rem, 2vw, 1.25rem);
		font-weight: 400;
		line-height: 1.9;
		color: var(--studio-white);
		margin: 0;
		text-align: justify;
	}

	/* Rates Section */
	.rates-section {
		background: var(--studio-black);
	}

	.rates-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 3rem;
		max-width: 900px;
		margin: 0 auto;
	}

	.rate-card {
		background: var(--studio-dark-gray);
		border: 4px solid var(--studio-yellow);
		padding: 3rem 2rem;
		text-align: center;
		box-shadow: 8px 8px 0 var(--studio-gray);
		transition: all 0.3s ease;
	}

	.rate-card:hover {
		transform: translate(-4px, -4px);
		box-shadow: 12px 12px 0 var(--studio-gray);
	}

	.rate-type {
		font-family: var(--font-condensed);
		font-size: 2rem;
		font-weight: 900;
		color: var(--studio-yellow);
		text-transform: uppercase;
		letter-spacing: 2px;
		margin-bottom: 1rem;
	}

	.rate-price {
		font-family: var(--font-display);
		font-size: clamp(2.25rem, 5vw, 3rem);
		line-height: 1.05;
		color: var(--studio-red);
		margin-bottom: 1rem;
		text-shadow: 2px 2px 0 var(--studio-black);
	}

	.rate-description {
		color: var(--studio-light-gray);
		font-size: 1.1rem;
		line-height: 1.5;
	}

	/* Equipment Section */
	.equipment-section {
		background: var(--studio-dark-gray);
		border-top: 4px solid var(--studio-yellow);
	}

	.equipment-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 2rem;
	}

	.equipment-card {
		background: var(--studio-gray);
		border: 3px solid var(--studio-white);
		padding: 2rem;
		box-shadow: 6px 6px 0 var(--studio-black);
	}

	.equipment-category {
		font-family: var(--font-body);
		font-size: 1.75rem;
		font-weight: 700;
		color: var(--studio-yellow);
		text-transform: uppercase;
		letter-spacing: 1.5px;
		margin: 0 0 1.5rem;
		padding-bottom: 1rem;
		border-bottom: 3px solid var(--studio-red);
	}

	.equipment-list {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.equipment-list li {
		display: flex;
		gap: 1rem;
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--studio-light-gray);
		color: var(--studio-white);
		font-size: 1.1rem;
	}

	.equipment-list li:last-child {
		border-bottom: none;
	}

	.equipment-list li::before {
		content: '▸';
		flex-shrink: 0;
		color: var(--studio-red);
		font-weight: bold;
		font-size: 1.2rem;
	}

	/* Gallery Section */
	.gallery-section {
		background: var(--studio-black);
		border-top: 4px solid var(--studio-red);
	}

	/*
	 * Photo wall. `dense` packing lets the wide shots take two columns without
	 * leaving holes behind them, and the two aspect ratios are picked so a
	 * two-column landscape tile ends up the same height as a one-column portrait
	 * tile — that's what keeps the rows lining up.
	 */
	.gallery-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
		grid-auto-flow: dense;
		gap: 1.25rem;
	}

	.gallery-item {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 3 / 4;
		padding: 0;
		overflow: hidden;
		background: var(--studio-gray);
		border: 3px solid var(--studio-white);
		box-shadow: 6px 6px 0 var(--studio-red);
		cursor: pointer;
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}

	.gallery-item.landscape {
		grid-column: span 2;
		aspect-ratio: 3 / 2;
	}

	.gallery-item:hover,
	.gallery-item:focus-visible {
		transform: translate(-3px, -3px);
		box-shadow: 9px 9px 0 var(--studio-yellow);
		outline: none;
	}

	.gallery-item img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		filter: saturate(0.9);
		transition: filter 0.15s ease;
	}

	.gallery-item:hover img,
	.gallery-item:focus-visible img {
		filter: saturate(1.1);
	}

	.gallery-caption {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 1.75rem 0.75rem 0.6rem;
		background: linear-gradient(to top, rgba(10, 10, 10, 0.92), transparent);
		color: var(--studio-white);
		font-family: var(--font-condensed);
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: 1px;
		text-transform: uppercase;
		text-align: left;
	}

	/* Blown-up photo */
	.lightbox {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: clamp(1rem, 4vw, 3rem);
	}

	.lightbox-backdrop {
		position: absolute;
		inset: 0;
		border: none;
		padding: 0;
		background: rgba(10, 10, 10, 0.94);
		cursor: pointer;
	}

	.lightbox-frame {
		position: relative;
		max-width: min(1100px, 100%);
		max-height: 100%;
		display: flex;
		flex-direction: column;
		border: 3px solid var(--studio-white);
		box-shadow: 10px 10px 0 var(--studio-red);
		background: #0a0a0a;
	}

	.lightbox-frame img {
		display: block;
		/* Leave room for the caption bar so tall shots still fit on screen. */
		max-height: calc(100vh - 11rem);
		max-width: 100%;
		object-fit: contain;
		margin: 0 auto;
	}

	.lightbox-bar {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.75rem 1rem;
		border-top: 3px solid var(--studio-white);
		font-family: var(--font-condensed);
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	.lightbox-caption {
		color: var(--studio-white);
		font-weight: 600;
	}

	.lightbox-count {
		color: var(--studio-yellow);
		font-weight: 700;
		white-space: nowrap;
	}

	.lightbox-close,
	.lightbox-nav {
		position: absolute;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--studio-black);
		color: var(--studio-white);
		border: 3px solid var(--studio-white);
		font-family: var(--font-condensed);
		line-height: 1;
		cursor: pointer;
		transition:
			background 0.15s ease,
			color 0.15s ease;
	}

	.lightbox-close:hover,
	.lightbox-nav:hover,
	.lightbox-close:focus-visible,
	.lightbox-nav:focus-visible {
		background: var(--studio-red);
		color: var(--studio-white);
		outline: none;
	}

	.lightbox-close {
		top: clamp(0.5rem, 2vw, 1.5rem);
		right: clamp(0.5rem, 2vw, 1.5rem);
		width: 3rem;
		height: 3rem;
		font-size: 2rem;
		padding-bottom: 0.25rem;
	}

	.lightbox-nav {
		top: 50%;
		transform: translateY(-50%);
		width: 3rem;
		height: 4rem;
		font-size: 2.5rem;
		padding-bottom: 0.35rem;
	}

	.lightbox-nav.prev {
		left: clamp(0.25rem, 1.5vw, 1.5rem);
	}

	.lightbox-nav.next {
		right: clamp(0.25rem, 1.5vw, 1.5rem);
	}

	/* Rates note */
	.rates-note {
		max-width: 760px;
		margin: 3rem auto 0;
		font-family: var(--font-condensed);
		font-size: clamp(1rem, 2vw, 1.25rem);
		line-height: 1.7;
		text-align: center;
		color: var(--studio-white);
		border-top: 3px solid var(--studio-red);
		padding-top: 1.5rem;
	}

	/* Samples Section */
	.samples-section {
		background: var(--studio-black);
		border-top: 4px solid var(--studio-yellow);
	}

	.samples-intro {
		max-width: 760px;
		margin: -1.5rem auto 3rem;
		font-family: var(--font-condensed);
		font-size: clamp(1rem, 2vw, 1.3rem);
		line-height: 1.7;
		text-align: center;
		color: var(--studio-white);
	}

	/* Booking Section */
	.booking-section {
		background: var(--studio-dark-gray);
		border-top: 4px solid var(--studio-red);
	}

	.booking-pending {
		max-width: 760px;
		margin: -1.5rem auto 3rem;
		padding: 1rem 1.5rem;
		background: var(--studio-gray);
		border-left: 6px solid var(--studio-yellow);
		font-family: var(--font-condensed);
		font-size: 1.15rem;
		line-height: 1.6;
		color: var(--studio-white);
	}

	.booking-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 3rem;
		max-width: 1000px;
		margin: 0 auto;
	}

	.booking-card {
		display: flex;
		flex-direction: column;
		background: var(--studio-gray);
		border: 4px solid var(--studio-white);
		padding: 2.5rem 2rem;
		box-shadow: 8px 8px 0 var(--studio-black);
	}

	.booking-type {
		font-family: var(--font-condensed);
		font-size: 2rem;
		font-weight: 900;
		color: var(--studio-yellow);
		text-transform: uppercase;
		letter-spacing: 2px;
		margin-bottom: 1rem;
	}

	.booking-blurb {
		margin: 0 0 1.5rem;
		line-height: 1.6;
		color: var(--studio-white);
	}

	.booking-includes {
		list-style: none;
		padding: 0;
		margin: 0 0 2rem;
		flex: 1;
	}

	.booking-includes li {
		display: flex;
		gap: 0.75rem;
		padding: 0.6rem 0;
		border-bottom: 1px solid var(--studio-light-gray);
		color: var(--studio-white);
		font-size: 1rem;
	}

	.booking-includes li:last-child {
		border-bottom: none;
	}

	.booking-includes li::before {
		content: '▸';
		flex-shrink: 0;
		color: var(--studio-red);
		font-weight: bold;
	}

	.booking-button {
		display: block;
		width: 100%;
		background: var(--studio-red);
		color: var(--studio-white);
		padding: 1rem 1.5rem;
		font-family: var(--font-condensed);
		font-size: 1.35rem;
		font-weight: 700;
		text-align: center;
		text-decoration: none;
		text-transform: uppercase;
		letter-spacing: 2px;
		border: 4px solid var(--studio-white);
		box-shadow: 6px 6px 0 var(--studio-black);
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.booking-button:hover {
		transform: translate(-2px, -2px);
		box-shadow: 8px 8px 0 var(--studio-black);
	}

	.booking-stub-note {
		margin-top: 1rem;
		font-family: var(--font-condensed);
		font-size: 1rem;
		letter-spacing: 1px;
		text-transform: uppercase;
		text-align: center;
		color: var(--studio-light-gray);
	}

	.booking-embed {
		margin-top: 1.5rem;
		border: 3px solid var(--studio-yellow);
		background: var(--studio-white);
	}

	.booking-embed iframe {
		display: block;
		width: 100%;
		height: 620px;
		border: 0;
	}

	/* Contact Section */
	.contact-section {
		background: var(--studio-dark-gray);
		border-top: 4px solid var(--studio-yellow);
		border-bottom: 6px solid var(--studio-red);
	}

	.contact-content {
		max-width: 1150px;
		margin: 0 auto;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
		align-items: start;
		gap: 3rem;
	}

	.contact-column {
		display: grid;
		gap: 3rem;
	}

	.contact-info {
		display: grid;
		gap: 2rem;
	}

	.contact-item {
		background: var(--studio-gray);
		padding: 2rem;
		border: 3px solid var(--studio-red);
		box-shadow: 6px 6px 0 var(--studio-black);
	}

	.contact-label {
		font-family: var(--font-condensed);
		font-size: 1.2rem;
		font-weight: 700;
		color: var(--studio-yellow);
		text-transform: uppercase;
		letter-spacing: 2px;
		margin-bottom: 0.5rem;
	}

	.contact-value {
		font-size: 1.5rem;
		color: var(--studio-white);
		font-weight: 500;
	}

	.contact-socials {
		background: var(--studio-gray);
		padding: 2rem;
		border: 3px solid var(--studio-yellow);
		box-shadow: 6px 6px 0 var(--studio-black);
	}

	.contact-link {
		color: var(--studio-white);
		text-decoration: none;
		border-bottom: 2px solid transparent;
		transition: border-color 0.15s ease;
	}

	.contact-link:hover,
	.contact-link:focus-visible {
		border-bottom-color: var(--studio-red);
		outline: none;
	}

	.socials-list {
		list-style: none;
		margin: 1rem 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.socials-list a {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		background: var(--studio-dark-gray);
		border: 2px solid var(--studio-white);
		color: var(--studio-white);
		text-decoration: none;
		transition:
			background 0.15s ease,
			transform 0.15s ease;
	}

	.socials-list a:hover,
	.socials-list a:focus-visible {
		background: var(--studio-red);
		transform: translateX(3px);
		outline: none;
	}

	.social-label {
		font-family: var(--font-condensed);
		font-weight: 700;
		letter-spacing: 2px;
		text-transform: uppercase;
	}

	.social-handle {
		font-family: var(--font-body);
		font-size: 0.9rem;
		color: var(--studio-yellow);
	}

	.socials-list a:hover .social-handle,
	.socials-list a:focus-visible .social-handle {
		color: var(--studio-white);
	}

	/* Kept for whenever a social account is removed and the list empties again. */
	.socials-placeholder {
		margin-top: 1rem;
		padding: 2rem;
		background: var(--studio-dark-gray);
		border: 2px dashed var(--studio-light-gray);
		text-align: center;
		color: var(--studio-light-gray);
	}

	/* Responsive */
	@media (max-width: 768px) {
		.hero-badge {
			font-size: 0.9rem;
			padding: 0.4rem 1rem;
		}

		.hero-cta {
			flex-direction: column;
			align-items: stretch;
		}

		.cta-button,
		.cta-button-secondary {
			width: 100%;
			max-width: 350px;
			margin: 0 auto;
		}

		.mission-statement {
			padding: 2rem;
		}

		.refined-mission-box {
			padding: 2rem;
		}

		.refined-mission-label {
			font-size: 1rem;
			padding: 0.4rem 1rem;
			left: 1rem;
		}

		.refined-mission-text {
			text-align: left;
		}

		.rates-grid,
		.booking-grid {
			grid-template-columns: 1fr;
		}

		.booking-embed iframe {
			height: 720px;
		}

		.equipment-grid {
			grid-template-columns: 1fr;
		}

		.container {
			padding: 3rem 1rem;
		}

		.gallery-grid {
			gap: 0.75rem;
		}

		.lightbox-nav {
			width: 2.5rem;
			height: 3.25rem;
			font-size: 2rem;
		}

		.lightbox-close {
			width: 2.5rem;
			height: 2.5rem;
			font-size: 1.6rem;
		}
	}

	/*
	 * Below this the grid is down to a single column, where `span 2` would
	 * conjure an implicit second column and push the wide shots off-screen.
	 */
	@media (max-width: 560px) {
		.gallery-item.landscape {
			grid-column: span 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gallery-item,
		.gallery-item img,
		.socials-list a {
			transition: none;
		}

		.gallery-item:hover,
		.gallery-item:focus-visible,
		.socials-list a:hover,
		.socials-list a:focus-visible {
			transform: none;
		}
	}
</style>
