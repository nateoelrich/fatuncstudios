export interface StudioRate {
	type: string;
	price: string;
	description: string;
}

export interface Equipment {
	category: string;
	items: string[];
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
	 * plus `booking.calHandle`.
	 */
	eventSlug: string;
	/** Prefilled subject for the email fallback while booking is unconfigured. */
	emailSubject: string;
}

export const studioInfo = {
	name: 'Fat Unc Studios',
	tagline: 'Making Art for the Rest of Us',
	description:
		'A DIY recording and rehearsal space for people building their own scene. Bring the songs, we bring the backline.',

	mission: {
		title: 'Our Mission',
		statement:
			"Fat Unc Studios is a DIY recording and rehearsal space for people who stopped waiting to be discovered. No label, no gatekeepers, no audition. The gear stays set up, the door stays open, and you pay what you can — because the only thing that should decide whether a record gets made is whether somebody wants to make it. If the scene you want doesn't exist yet, this is where you start building it."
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
			price: 'Pay What You Can',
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
			items: ['Dynamic mics', 'Condenser mics', 'Ribbon mics', 'Various specialty mics']
		},
		{
			category: 'Strings and Amps',
			items: [
				'Marshall MG15FX',
				'Line6 HX Stomp',
				'Epiphone Les Paul Special II',
				'Epiphone SG Special VE',
				'Ibanex Talman Bass'
			]
		},
		{
			category: 'Sound System',
			items: ['PA system', 'Monitors', 'Cables and accessories']
		}
	] as Equipment[],

	gallery: {
		title: 'The Space',
		// Placeholder for images - user will add later
		images: []
	},

	contact: {
		title: 'Book a Session',
		email: 'nate@fatuncstudios.com',
		phone: '[Your phone number]',
		location: '[Your location]',
		// Placeholder for social links - user will add later
		socials: []
	}
};

/**
 * Calendar booking.
 *
 * This site is statically generated (adapter-static), so there is no server to
 * hold Google API credentials — booking runs through Cal.com, which syncs to
 * the Google Calendars behind the studio account. Setup steps are in
 * docs/studio-booking-setup.md.
 *
 * The account is cal.com/fatuncstudios, owned by the Google Workspace account
 * nate@fatuncstudios.com, with two event types whose slugs match
 * `BookingOption.eventSlug` below and which write to the Rehearsal and
 * Production Google Calendars. Blanking `calHandle` drops the page back to a
 * prefilled mailto, which is the safe fallback if the account ever goes away.
 */
export const booking = {
	/** 'cal' = Cal.com, 'google' = Google Calendar appointment schedules, 'none' = off. */
	provider: 'cal' as 'google' | 'cal' | 'none',

	/**
	 * Cal.com username — the <handle> in https://cal.com/<handle>/<event>.
	 * Empty string = not claimed yet, so the page uses the email fallback.
	 */
	calHandle: 'fatuncstudios',

	/** The Google account that owns the studio calendars and gets the booking mail. */
	calendarEmail: 'nate@fatuncstudios.com',

	/** Shown above the booking cards until `calHandle` is filled in. */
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
			emailSubject: 'Production time booking request'
		}
	] as BookingOption[]
};

/** True once there is a Cal.com handle to build booking links from. */
export const bookingIsLive = booking.provider === 'cal' && booking.calHandle !== '';

/** Public Cal.com booking page for a session type, or '' if booking isn't live. */
export function bookingUrlFor(option: BookingOption): string {
	return bookingIsLive ? `https://cal.com/${booking.calHandle}/${option.eventSlug}` : '';
}

/**
 * Same page in Cal.com's embed mode, themed to match the studio.
 *
 * Cal.com enters embed mode from the `/embed` path segment plus an `embed=`
 * query param holding the embed namespace (empty for a single embed) — that is
 * what Cal.com's own embed.js builds. `?embed=true` on the normal booking URL
 * does *not* work: the page still renders with full site chrome. Cal.com sends
 * no X-Frame-Options or CSP frame-ancestors on these pages, so a plain iframe
 * is fine and we don't need their embed script.
 */
export function bookingEmbedUrlFor(option: BookingOption): string {
	const url = bookingUrlFor(option);
	return url ? `${url}/embed?embed=&theme=dark` : '';
}
