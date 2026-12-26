'use client'

import { signIn } from 'next-auth/react'

const LoginButton = () => {
  return (
    <button
      type="button"
      className="mx-auto mt-5 block h-12 w-full max-w-[400px] cursor-pointer rounded-lg bg-ink text-sm font-medium text-white transition hover:bg-black/80"
      onClick={() => signIn('google',{
        callbackUrl: '/mypage'
      })}
    >
      Sign in with Google
    </button>
  )
}

export default LoginButton
