const reducedMotion = window.matchMedia(
	"(prefers-reduced-motion: reduce)",
).matches

const bar = document.querySelector<HTMLElement>("#bar")
const darkSections = Array.from(
	document.querySelectorAll<HTMLElement>(".name, .story, .foot"),
)

const chapters = Array.from(document.querySelectorAll<HTMLElement>(".chap"))
const bandage = document.querySelector<SVGGElement>("#bandage")
const patch = document.querySelector<SVGPathElement>("#patch")
const pawRemoval = document.querySelector<SVGGElement>("#paw-removal")
const pawCaption = document.querySelector<HTMLElement>("#pawcap")
let lastCaption = ""

function updateScrollEffects(): void {
	if (bar) {
		bar.classList.toggle("solid", window.scrollY > 40)

		const markerY = 60
		const isOverDarkSection = darkSections.some((section) => {
			const rect = section.getBoundingClientRect()
			return rect.top <= markerY && rect.bottom > markerY
		})
		bar.classList.toggle("dark", isOverDarkSection && window.scrollY > 40)
	}

	if (!chapters.length || !bandage || !patch || !pawRemoval) return

	const viewportHeight = window.innerHeight
	const first = chapters[0].getBoundingClientRect()
	const last = chapters.at(-1)?.getBoundingClientRect()
	if (!last) return

	const start = first.top + first.height * 0.3 - viewportHeight * 0.6
	const end = last.top + last.height * 0.3 - viewportHeight * 0.6
	const progress = Math.min(1, Math.max(0, -start / (end - start || 1)))

	let chapterIndex = 0
	for (let index = 0; index < chapters.length; index += 1) {
		if (chapters[index].getBoundingClientRect().top < viewportHeight * 0.6) {
			chapterIndex = index
		}
	}

	const finalChapter = chapters.at(-1)
	const finalChapterTop = finalChapter
		? finalChapter.getBoundingClientRect().top
		: viewportHeight
	const fadeStart = viewportHeight * 0.75
	const fadeEnd = viewportHeight * 0.25
	const removalProgress = reducedMotion
		? 1
		: Math.max(
				0,
				Math.min(1, (fadeStart - finalChapterTop) / (fadeStart - fadeEnd)),
			)
	const loosen = progress
	const rotation = -loosen * 7 - removalProgress * 38
	const translateX = removalProgress * 150
	const translateY = -loosen * 4 - removalProgress * 120
	const removalOpacity = reducedMotion ? 0 : 1 - removalProgress

	bandage.style.transform = `translate(${translateX}px, ${translateY}px) rotate(${rotation}deg)`
	bandage.style.opacity = String(removalOpacity)
	patch.style.opacity = String(removalOpacity)
	pawRemoval.style.opacity = "1"

	const caption = chapters[chapterIndex]?.dataset.cap ?? ""
	if (pawCaption && caption !== lastCaption) {
		pawCaption.textContent = caption
		lastCaption = caption
	}
}

window.addEventListener("scroll", updateScrollEffects, { passive: true })
window.addEventListener("resize", updateScrollEffects)
updateScrollEffects()

const revealItems = Array.from(document.querySelectorAll<HTMLElement>(".rise"))
if (!reducedMotion && "IntersectionObserver" in window) {
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					entry.target.classList.add("in")
					observer.unobserve(entry.target)
				}
			}
		},
		{ rootMargin: "0px 0px -10% 0px" },
	)

	for (const item of revealItems) observer.observe(item)
} else {
	for (const item of revealItems) item.classList.add("in")
}

interface Guideline {
	question: string
	answer: "yes" | "no"
	message: string
}

const guidelines: Guideline[] = [
	{
		question: "Do you live in New Mexico?",
		answer: "yes",
		message:
			"The Foundation can only help legal residents of New Mexico living in-state.",
	},
	{
		question: "Has your pet still to be treated?",
		answer: "yes",
		message:
			"The Foundation focuses on animals that have not had the care they need yet, so a bill for treatment already done cannot be covered.",
	},
	{
		question: "Is it surgery or physical rehabilitation, beyond routine care?",
		answer: "yes",
		message:
			"Routine care, such as spay or neuter, vaccines, heartworm prevention or an office visit, is outside what the Foundation covers.",
	},
	{
		question:
			"Will your veterinarian accept a check from OSCAR after treatment?",
		answer: "yes",
		message:
			"The Foundation pays your veterinarian by check once treatment is done and an itemized bill arrives, so your vet needs to agree to that.",
	},
	{
		question: "Is your pet spayed or neutered, or will you agree to it?",
		answer: "yes",
		message:
			"Pets helped by the Foundation are spayed or neutered, so this needs your agreement.",
	},
	{
		question: "Is this your first application to OSCAR?",
		answer: "yes",
		message:
			"Owners who have had help from the Foundation before are not usually eligible again, unless the Board approves it.",
	},
]

const questions = document.querySelector<HTMLElement>("#qs")
const verdict = document.querySelector<HTMLElement>("#verdict")
const answers = new Map<number, "yes" | "no">()

function judgeEligibility(): void {
	if (!verdict) return

	const missed = guidelines
		.map((guideline, index) => {
			const answer = answers.get(index)
			return answer && answer !== guideline.answer ? guideline.message : null
		})
		.find((message) => message !== null)

	const complete = answers.size === guidelines.length
	verdict.classList.toggle("ok", complete && !missed)

	if (missed) {
		verdict.innerHTML = `${missed}<br><br>Questions about your case: <a href="tel:+15058219101">(505) 821-9101</a>.`
	} else if (complete) {
		verdict.innerHTML =
			'It sounds like you can apply. Print the form, fill it out completely, and send it with your veterinarian\'s diagnosis and estimate.<br><a class="btn" href="/assistance-application.pdf" target="_blank" rel="noopener">The application form (PDF)</a>'
	} else {
		verdict.textContent =
			"So far so good. Answer the rest to see where you stand."
	}
}

const menuToggle = document.querySelector<HTMLButtonElement>("#menu-toggle")
const mobileMenu = document.querySelector<HTMLElement>("#mobile-menu")
const mobileMenuPaw = document.querySelector<HTMLElement>("#mobile-menu-paw")

function setMobileMenu(open: boolean): void {
	if (!menuToggle || !mobileMenu) return
	menuToggle.setAttribute("aria-expanded", String(open))
	menuToggle.setAttribute(
		"aria-label",
		open ? "Close navigation menu" : "Open navigation menu",
	)
	mobileMenu.hidden = !open
	if (!open && mobileMenuPaw) {
		mobileMenuPaw.classList.remove("visible")
	}
}

if (menuToggle && mobileMenu) {
	menuToggle.addEventListener("click", () => {
		setMobileMenu(menuToggle.getAttribute("aria-expanded") !== "true")
	})
	const mobileMenuLinks = Array.from(
		mobileMenu.querySelectorAll<HTMLAnchorElement>("a"),
	)

	const moveMobileMenuPaw = (link: HTMLAnchorElement): void => {
		if (!mobileMenuPaw) return
		const text = link.querySelector<HTMLElement>("span")
		if (!text) return

		const menuRect = mobileMenu.getBoundingClientRect()
		const textRect = text.getBoundingClientRect()
		mobileMenuPaw.style.left = `${textRect.right - menuRect.left + 10}px`
		mobileMenuPaw.style.top = `${textRect.top - menuRect.top + textRect.height / 2}px`
		mobileMenuPaw.classList.add("visible")
	}

	mobileMenuLinks.forEach((link) => {
		link.addEventListener("mouseenter", () => moveMobileMenuPaw(link))
		link.addEventListener("focus", () => moveMobileMenuPaw(link))
		link.addEventListener("click", () => setMobileMenu(false))
	})
	mobileMenu.addEventListener("mouseleave", () => {
		mobileMenuPaw?.classList.remove("visible")
	})
	mobileMenu.addEventListener("focusout", (event) => {
		if (!mobileMenu.contains(event.relatedTarget as Node)) {
			mobileMenuPaw?.classList.remove("visible")
		}
	})
	document.addEventListener("click", (event) => {
		if (mobileMenu.hidden) return

		const target = event.target
		if (!(target instanceof Node)) return
		if (target === menuToggle || menuToggle?.contains(target)) return
		if (mobileMenu.contains(target)) return

		const menuRect = mobileMenu.getBoundingClientRect()
		if (event.clientX < menuRect.left || event.clientX > menuRect.right) return

		setMobileMenu(false)
	})
	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && !mobileMenu.hidden) {
			setMobileMenu(false)
			menuToggle.focus()
		}
	})
}

document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
	link.addEventListener("click", (event) => {
		const hash = link.getAttribute("href")
		if (!hash || hash === "#") return

		const target = document.querySelector<HTMLElement>(hash)
		if (!target) return

		event.preventDefault()
		if (menuToggle && mobileMenu) setMobileMenu(false)

		const headerHeight = bar?.getBoundingClientRect().height ?? 0
		const targetTop =
			target === document.body
				? 0
				: target.getBoundingClientRect().top + window.scrollY - headerHeight

		history.pushState(null, "", hash)
		window.scrollTo({
			top: Math.max(0, targetTop),
			behavior: reducedMotion ? "auto" : "smooth",
		})
	})
})

if (questions) {
	guidelines.forEach((guideline, index) => {
		const row = document.createElement("div")
		row.className = "q"
		row.innerHTML = `<span>${guideline.question}</span><div class="yn" role="group" aria-label="${guideline.question}"><button type="button" data-v="yes" aria-pressed="false">Yes</button><button type="button" data-v="no" aria-pressed="false">No</button></div>`

		row.querySelectorAll<HTMLButtonElement>("button").forEach((button) => {
			button.addEventListener("click", () => {
				const value = button.dataset.v
				if (value !== "yes" && value !== "no") return

				answers.set(index, value)
				row.querySelectorAll("button").forEach((sibling) => {
					sibling.setAttribute("aria-pressed", String(sibling === button))
				})
				judgeEligibility()
			})
		})

		questions.appendChild(row)
	})
}
