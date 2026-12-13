import type { BlackPieceType } from './chessRules'

import best from './assets/best.webp'
import book from './assets/book.webp'
import brilliant from './assets/brilliant.webp'
import excellent from './assets/excellent.webp'
import good from './assets/good.webp'
import great from './assets/great.webp'

import css from './assets/css.webp'
import externalLink from './assets/external-link.webp'
import html from './assets/html.webp'
import js from './assets/js.webp'
import python from './assets/python.webp'
import react from './assets/react.webp'
import ts from './assets/ts.webp'
import vite from './assets/vite.webp'

import character from './assets/character.webp'
import chess from './assets/chess.webp'
import cryptoKraker from './assets/cryptoKraker.webp'
import dropfinderPiece from './assets/dropfinder1.webp'
import dropfinderCard from './assets/dropfinder2.webp'
import ezmail from './assets/ezmail.webp'
import folio from './assets/folio.svg'
import github from './assets/github.webp'
import liftature from './assets/liftature.svg'
import linkedin from './assets/linkedin.webp'
import profile from './assets/black-king.png'
import resumeIcon from './assets/resume.svg'

type Verdict = { label: string; icon: string }

const VERDICTS = {
  brilliant: { label: 'Brilliant Move!', icon: brilliant },
  best: { label: 'Best Move!', icon: best },
  excellent: { label: 'Excellent Move!', icon: excellent },
  great: { label: 'Great Move!', icon: great },
  good: { label: 'Good Move!', icon: good },
  book: { label: 'Book Move!', icon: book },
} satisfies Record<string, Verdict>

type CardLink = { href: string; label: string; icon: string }

const TECH = {
  css: { href: 'https://developer.mozilla.org/en-US/docs/Web/CSS', label: 'CSS', icon: css },
  html: { href: 'https://html.spec.whatwg.org/', label: 'HTML', icon: html },
  js: { href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', label: 'JavaScript', icon: js },
  python: { href: 'https://docs.python.org/3/', label: 'Python', icon: python },
  react: { href: 'https://react.dev/', label: 'React', icon: react },
  ts: { href: 'https://www.typescriptlang.org/docs/', label: 'TypeScript', icon: ts },
  vite: { href: 'https://vite.dev/guide/', label: 'Vite', icon: vite },
} satisfies Record<string, CardLink>

const visit = (href: string, label: string): CardLink => ({ href, label, icon: externalLink })

// Put the PDF at public/resume.pdf
const RESUME = `${import.meta.env.BASE_URL}resume.pdf`

export type CardData = {
  title: string
  // Image used for the piece on the board
  piece: string
  // Image shown on the card itself
  image: string
  verdict: Verdict
  links?: CardLink[]
  facts?: [label: string, value: string][]
  story?: string[]
}

export const CARDS: Record<BlackPieceType, CardData> = {
  profile: {
    title: 'Profile Card',
    piece: profile,
    image: character,
    verdict: VERDICTS.brilliant,
    links: [
      { href: RESUME, label: 'Open my resume', icon: resumeIcon },
    ],
    facts: [
      ['Name', 'Spencer Wong'],
      ['University', 'UNSW'],
      ['Degree', 'Computer Science & Commerce'],
      ['Favourite Opening', 'Danish Gambit'],
    ],
  },
  folio: {
    title: 'Folio Card',
    piece: folio,
    image: folio,
    verdict: VERDICTS.brilliant,
    links: [TECH.html, TECH.css, TECH.js, visit('https://spencerwong1.github.io/folio/', 'Visit Folio')],
    story: [
      'Do you ever wonder how much you’re actually worth? 🤔',
      'I love watching my investments grow...',
      'but with everything diversified across stocks, ETFs, crypto and cash, all in different currencies, there was no single place to see one number 😤',
      'So I took it into my own hands and designed Folio from the ground up...',
      'It automatically converts every asset into your currency of choice, so you see your whole net worth as one number...',
      'The landing page is live, so come join the waitlist! 📈',
    ],
  },
  liftature: {
    title: 'Liftature Card',
    piece: liftature,
    image: liftature,
    verdict: VERDICTS.brilliant,
    links: [TECH.python, visit('https://liftature.streamlit.app/', 'Visit Liftature')],
    story: [
      'I’d consider myself a pretty big perfectionist, to the point where I try to optimise EVERYTHING...',
      'But on GymTok, one creator says protein timing is everything, the next says it doesn’t matter... and nobody links a source 😵‍💫',
      'So tada! Liftature (Lift + Literature) was born 📚',
      'Ask any lifting question and it answers from published research, not opinion or AI hallucination, with every claim linked to the actual paper...',
      'It even tailors the findings to your weight, age and goals, and flags when a study might not fit someone like you 💪',
      'It’s in VERY early development, so any feedback is truly appreciated! (I’ve added Jeff Nippard’s papers 😉)',
    ],
  },
  dropfinder: {
    title: 'Dropfinder Card',
    piece: dropfinderPiece,
    image: dropfinderCard,
    verdict: VERDICTS.best,
    links: [TECH.html, TECH.css, TECH.js, visit('https://spencerwong1.github.io/dropfinder/', 'Visit Dropfinder')],
    story: [
      'Being my first project, I wanted to curate an original application that was useful...',
      'I found myself constantly trying to time my workout sets to the beat drop of songs...',
      'or skipping ahead to find the melody or beat drop of a friend’s recommendation...',
      'who the heck has time to listen to an entire song before giving it a rating? 😆',
      'After some thorough Spotify API research, Dropfinder came to life!',
    ],
  },
  ezmail: {
    title: 'Ezmail Card',
    piece: ezmail,
    image: ezmail,
    verdict: VERDICTS.great,
    links: [TECH.react, TECH.html, TECH.css, TECH.js, visit('https://spencerwong1.github.io/ezmail/', 'Visit Ezmail')],
    story: [
      'Being a first-gen Australian, English is not my parents’ first language...',
      'I was pestered to write emails or make phone calls for a myriad of tasks...',
      'So I decided to use my coding skills to simplify emails for them...',
      'Using the OpenAI API, Ezmail was born!...',
      'It even has a built-in editor: highlight any part of the email and it only rewrites that bit ✏️',
      'Made this for you Mum ❤️',
    ],
  },
  cryptoKraker: {
    title: 'CryptoKraker Card',
    piece: cryptoKraker,
    image: cryptoKraker,
    verdict: VERDICTS.excellent,
    links: [TECH.python],
    story: [
      '“The best way to make money is with money”...',
      'I took it as a challenge to combine my computer science and finance background...',
      'Using the Kraken API, CryptoKraker was born!...',
      'Although I am yet to actually make money...',
      'this project serves as a reminder that anything is possible with code ✊🏼',
    ],
  },
  chess: {
    title: 'Chess Card',
    piece: chess,
    image: chess,
    verdict: VERDICTS.good,
    links: [TECH.vite, TECH.ts, TECH.react, TECH.css],
    story: [
      'I wanted to build a website to showcase my portfolio and personality...',
      'So I thought, why not make it interactive, engaging and fun...',
      'Welcome to my chessboard! Hope you enjoy 😁',
      'Capture the next piece to find out more',
    ],
  },
  github: {
    title: 'GitHub Card',
    piece: github,
    image: github,
    verdict: VERDICTS.book,
    links: [visit('https://github.com/spencerwong1', 'Visit my GitHub')],
    story: ['Visit my GitHub page to find out more about me and my projects!'],
  },
  linkedin: {
    title: 'LinkedIn Card',
    piece: linkedin,
    image: linkedin,
    verdict: VERDICTS.book,
    links: [visit('https://www.linkedin.com/in/spencerwongg/', 'Visit my LinkedIn')],
    story: ['Visit my LinkedIn page to find out more about me!'],
  },
}
