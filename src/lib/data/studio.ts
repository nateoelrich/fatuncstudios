export interface StudioRate {
	type: string;
	price: string;
	description: string;
}

export interface Equipment {
	category: string;
	items: string[];
}

export interface GalleryImage {
	/** Full-size file under static/photos, shown in the lightbox. */
	src: string;
	/** Smaller copy of the same shot, used for the grid so the page loads light. */
	thumb: string;
	alt: string;
	/** Short line shown under the photo in the lightbox. */
	caption: string;
	/**
	 * Drives the grid layout: the landscape shots get a wider cell so the room
	 * reads as a room, instead of every photo being cropped to the same square.
	 */
	orientation: 'landscape' | 'portrait';
}

export interface SampleTrack {
	/** File under static/samples, served straight from the static dir. */
	src: string;
	title: string;
	/** Short line on what the track is or what was being tried. */
	blurb: string;
	/** mm:ss, hardcoded so the list reads right before any audio is fetched. */
	duration: string;
	/** MIME type for the <source> element. */
	type: string;
}

export interface SocialLink {
	label: string;
	/** Shown instead of the bare URL, e.g. an @handle. */
	handle: string;
	url: string;
}

export interface BookingOption {
	/** Anchor id / key for this booking type. */
	id: string;
	label: string;
	blurb: string;
	/** What the session actually includes, shown as bullets. */
	includes: string[];
	/**
	 * Cal.com event-type slug — the last segment of
	 * https://cal.com/<handle>/<eventSlug>. Booking URLs are built from this
	 * plus `booking.calHandle`. Only used when `booking.provider` is `'cal'`.
	 */
	eventSlug: string;
	/**
	 * Full Google Calendar appointment-schedule URL for this session type, used
	 * when `booking.provider` is `'google'`.
	 *
	 * Unlike Cal.com's `handle/slug`, these URLs are **not composable**: each
	 * schedule gets an opaque server-generated ID
	 * (`https://calendar.google.com/calendar/appointments/schedules/<id>`), so
	 * there is nothing to build it from and every option has to carry its own.
	 * Copy it out of Google Calendar — hover the booking page → *Options →
	 * Sharing options → Website embed → Inline booking page* and take the
	 * iframe's `src` (see docs/studio-booking-setup.md).
	 *
	 * Paste the **long** calendar.google.com form, not the
	 * `calendar.app.google/<code>` short link: the short link redirects to the
	 * same page but is served with `X-Frame-Options: SAMEORIGIN`, so browsers
	 * refuse to iframe it.
	 *
	 * Empty string = this schedule hasn't been created yet, which keeps
	 * `bookingIsLive` false and leaves the page on the mailto fallback.
	 */
	googleScheduleUrl: string;
	/** Prefilled subject for the email fallback while booking is unconfigured. */
	emailSubject: string;
}

export const studioInfo = {
	name: 'Fat Unc Studios',
	tagline: 'Making Art for the Rest of Us',
	description:
		'A recording and rehearsal space with built in backline, drummer if needed, and plug in play style recording. Need a demo made with a competent drummer, or perhaps you have everything and need the space to create your masterpiece to the finished product. I can help you with that and everything in between!',

	mission: {
		title: 'Our Mission',
		statement:
			"Fat Unc Studios is an authentic DIY recording and rehearsal space for people who want to create for the sake of creating! Build anything from releasable demos, to jams to play for your mom, or finish that masterpiece you've been working hard on for uncountable years. No pressure, no gatekeeping, just creating. The gear stays set up, the door stays open, and you pay what you can — because the only thing that should decide whether a record gets made is whether somebody wants to make it. If the scene you want doesn't exist yet, this is where you start building it."
	},

	rates: [
		{
			type: 'Rehearsal',
			price: 'Pay What You Can',
			description:
				'Your band, our backline. Drums, amps, and PA already set up — show up with sticks, cables, and songs.'
		},
		{
			type: 'Recording & Production',
			price: '$40/hr (suggested)',
			description:
				'Studio time with me behind the board. Tracking, overdubs, rough mixes — demos to finished songs.'
		}
	] as StudioRate[],

	ratesNote:
		'No set price, no minimum, nobody turned away for being broke. Pay what the session was worth to you — cash, trade, or a favor down the line.',

	equipment: [
		{
			category: 'Drums',
			items: [
				'Mapex Armory (22" kick, various toms)',
				'Meinl Dual Classic cymbals(14" hi-hats, 12"/16" crash, 20" ride, 18" China)',
				'Ludwig Universal Snare',
				"Drum mics - all of 'em"
			]
		},
		{
			category: 'Microphones',
			items: [
				'AT4040 Cardioid Condenser (x2)',
				'Shure SM57 (x4)',
				'Audix D6',
				'Shure SM58',
				'Shure Beta 52',
				'RODE M5 (x2)',
				'Yamaha EAD10'
			]
		},
		{
			category: 'Strings and Amps',
			items: [
				'Marshall MG15FX',
				'Line6 HX Stomp',
				'Epiphone Les Paul Special II',
				'Epiphone SG Special VE',
				'Ibanez Talman Bass'
			]
		},
		{
			category: 'Sound System/Recording',
			items: ['Mackie 10Channel Mixer', 'Mackie 1400watt Speakers (x2)', 'Cables and accessories']
		}
	] as Equipment[],

	gallery: {
		title: 'The Space',
		/**
		 * Photos of the room, served straight out of `static/photos` rather than
		 * imported: the site is statically generated, these never change per
		 * build, and keeping them out of the bundle means adding a shot is a file
		 * drop plus an entry here.
		 *
		 * Each one ships twice — a `-thumb` copy for the grid and the full-size
		 * file for the lightbox — so opening the page costs ~400KB of thumbnails
		 * instead of ~1.3MB of full frames.
		 */
		images: [
			{
				src: '/photos/live-room.webp',
				thumb: '/photos/live-room-thumb.webp',
				alt: 'The live room: drum kit, guitars on stands, and mic stands against foam-treated walls.',
				caption: 'The live room — backline stays set up',
				orientation: 'landscape'
			},
			{
				src: '/photos/behind-the-kit.webp',
				thumb: '/photos/behind-the-kit-thumb.webp',
				alt: 'View from the drum throne across the kit toward the monitor and control desk.',
				caption: 'What you see from the throne',
				orientation: 'portrait'
			},
			{
				src: '/photos/control-desk.webp',
				thumb: '/photos/control-desk-thumb.webp',
				alt: 'Control desk with monitor, laptop, and interface, under saint posters on the wall.',
				caption: 'The desk, and the patron saints',
				orientation: 'portrait'
			},
			{
				src: '/photos/mapex-kit.webp',
				thumb: '/photos/mapex-kit-thumb.webp',
				alt: 'Close view of the Mapex Armory kit — rack tom, kick, and cymbals.',
				caption: 'Mapex Armory, miked and ready',
				orientation: 'portrait'
			},
			{
				src: '/photos/toms-overhead.webp',
				thumb: '/photos/toms-overhead-thumb.webp',
				alt: 'Overhead view of toms and cymbals with a pair of sticks resting on a drum head.',
				caption: 'Sticks down, between takes',
				orientation: 'portrait'
			},
			{
				src: '/photos/pa-and-cables.webp',
				thumb: '/photos/pa-and-cables-thumb.webp',
				alt: 'Mackie PA speaker and coiled cables hanging on the foam-treated wall by the door.',
				caption: 'PA and cables, by the door',
				orientation: 'portrait'
			}
		] as GalleryImage[]
	},

	samples: {
		title: 'Samples',
		/**
		 * Tracks cut in the room, served out of `static/samples` for the same
		 * reason the photos are: static build, no per-build changes, and adding
		 * one is a file drop plus an entry here.
		 *
		 * AAC in an MP4 container (.m4a) straight off the recorder — every
		 * current browser decodes it, so there is no second encode to keep in
		 * sync. Nothing is preloaded beyond metadata; the files are 4–8MB each
		 * and only the track somebody actually presses play on gets fetched.
		 */
		tracks: [
			{
				src: '/samples/the-hard-stuff.m4a',
				title: 'The Hard Stuff',
				blurb: 'Metal type mix feature me on all the things',
				duration: '2:20',
				type: 'audio/mp4'
			},
			{
				src: '/samples/fall-ert-bur.m4a',
				title: 'Fall Ert Bur',
				blurb: 'Cover of a famous pop punk song',
				duration: '3:52',
				type: 'audio/mp4'
			},
			{
				src: '/samples/witches-drum-sample.m4a',
				title: 'Witches',
				blurb: 'A sample of an original song by Nick Kurtz (drum heavy mix)',
				duration: '1:50',
				type: 'audio/mp4'
			}
		] as SampleTrack[]
	},

	contact: {
		title: 'Book a Session',
		email: 'nate@fatuncstudios.com',
		phone: '253-376-9293',
		/**
		 * Empty until there's an address to publish — the contact block skips any
		 * field left blank rather than printing a placeholder on the live site.
		 */
		location: '',
		socials: [
			{
				label: 'Instagram',
				handle: '@fatuncstudios',
				url: 'https://www.instagram.com/fatuncstudios/'
			}
		] as SocialLink[]
	}
};

/**
 * Calendar booking.
 *
 * This site is statically generated (adapter-static), so there is no server to
 * hold Google API credentials and no way to write to a calendar from our own
 * code. Booking therefore runs through a **hosted booking page** that we either
 * link to or iframe. Setup steps are in docs/studio-booking-setup.md.
 *
 * Two providers are supported, and both stay wired up on purpose:
 *
 * - `'google'` — Google Calendar **appointment schedules** on the Workspace
 *   account nate@fatuncstudios.com. This is the primary path now that the
 *   studio has Workspace on fatuncstudios.com: bookings land directly on the
 *   studio calendars with no third party in the middle.
 * - `'cal'` — Cal.com (cal.com/fatuncstudios), the **fallback**. Google caps
 *   personal accounts *and* Workspace **Business Starter** at a single booking
 *   page, and we need two independently bookable things (rehearsal and
 *   production). If the subscription turns out to be Starter rather than
 *   Business Standard, flip `provider` back to `'cal'` and everything below
 *   keeps working — which is why none of the Cal.com wiring has been deleted.
 *
 * Either way, an unconfigured provider drops the page back to a prefilled
 * mailto, which is the safe fallback if a booking account ever goes away.
 */
export const booking = {
	/** 'cal' = Cal.com, 'google' = Google Calendar appointment schedules, 'none' = off. */
	provider: 'google' as 'google' | 'cal' | 'none',

	/**
	 * Cal.com username — the <handle> in https://cal.com/<handle>/<event>.
	 * Only read when `provider` is `'cal'`. Kept populated so switching back is
	 * a one-word change; empty string = not claimed, so the page would use the
	 * email fallback.
	 */
	calHandle: 'fatuncstudios',

	/** The Google account that owns the studio calendars and gets the booking mail. */
	calendarEmail: 'nate@fatuncstudios.com',

	/** Shown above the booking cards until the active provider is configured. */
	pendingMessage:
		'Online booking is being wired up. Until then, email and we will get you on the calendar.',

	options: [
		{
			id: 'rehearsal',
			label: 'Rehearsal',
			blurb:
				'Block out the room for your band — or yourself. Backline is ours, so you travel light.',
			includes: [
				'Full backline: drums, amps, PA',
				'Solo or full band',
				'Bring sticks, cables, and your own guitars if you want them'
			],
			eventSlug: 'rehearsal',
			googleScheduleUrl:
				'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1-M8q0rCmA2_88s3CRHY0rUzLdYQpHa_W0Tlhle6q2awqTNFwXzQowrDm2ledwcVvuBlFlwHYL',
			emailSubject: 'Rehearsal booking request'
		},
		{
			id: 'production',
			label: 'Production Time',
			blurb:
				'Tracking and production with me in the room. Come in with a riff or a finished arrangement.',
			includes: [
				'Engineering and production with Nate',
				'Tracking, overdubs, rough mixes',
				'Scheduled separately from rehearsal blocks'
			],
			eventSlug: 'production',
			googleScheduleUrl:
				'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3u6GgqE0VPXtJsXsZ2CfAhH4d0m-TuLbsBVryvXe4C054x1HzGD3qY8TcYhqcwteiNsb7eyyW4',
			emailSubject: 'Production time booking request'
		}
	] as BookingOption[]
};

/**
 * True once the active provider has everything it needs to build booking links.
 *
 * Google appointment-schedule URLs are opaque per-schedule IDs that can only be
 * copied out of the Calendar UI, so this gates on **every** option having one:
 * a half-filled config would otherwise iframe an empty page on one card. The
 * Cal.com branch gates on `calHandle` the same way, since its URLs are built
 * from a handle plus a slug.
 */
export const bookingIsLive =
	booking.provider === 'google'
		? booking.options.every((option) => option.googleScheduleUrl !== '')
		: booking.provider === 'cal' && booking.calHandle !== '';

/**
 * Public booking page for a session type, or '' if booking isn't live.
 *
 * Google URLs are taken verbatim from the option, because there is nothing to
 * compose them from. Cal.com URLs are built from the handle plus the slug.
 */
export function bookingUrlFor(option: BookingOption): string {
	if (!bookingIsLive) return '';
	return booking.provider === 'google'
		? option.googleScheduleUrl
		: `https://cal.com/${booking.calHandle}/${option.eventSlug}`;
}

/**
 * Same page in the provider's embed mode, themed to match the studio where the
 * provider allows it.
 *
 * **Google**: the embed src is the *same* schedule URL plus `gv=true` — that is
 * what the Calendar UI's own *Website embed → Inline booking page* snippet
 * emits. Verified against a real schedule page: both forms return 200 with
 * byte-identical server HTML (`gv` is consumed client-side), and neither sends
 * `X-Frame-Options` or a CSP `frame-ancestors`, so a plain iframe is allowed.
 * The `calendar.app.google/<code>` short link is **not** interchangeable here:
 * it 302s to the long URL but serves `X-Frame-Options: SAMEORIGIN`, so a
 * browser refuses to frame it. Always paste the long
 * `calendar.google.com/calendar/appointments/schedules/<id>` form. Google
 * exposes no theme parameter, so the embed renders in Google's own light UI.
 *
 * **Cal.com**: embed mode comes from the `/embed` path segment plus an `embed=`
 * query param holding the embed namespace (empty for a single embed) — that is
 * what Cal.com's own embed.js builds. `?embed=true` on the normal booking URL
 * does *not* work: the page still renders with full site chrome. Cal.com also
 * sends no X-Frame-Options or CSP frame-ancestors, so we don't need their
 * embed script.
 */
export function bookingEmbedUrlFor(option: BookingOption): string {
	const url = bookingUrlFor(option);
	if (!url) return '';
	if (booking.provider === 'google') {
		if (/[?&]gv=/.test(url)) return url;
		return `${url}${url.includes('?') ? '&' : '?'}gv=true`;
	}
	return `${url}/embed?embed=&theme=dark`;
}
