import { useProfile } from './queries.js'
import { useCart } from './cart.jsx'

export const GATE_MESSAGE = 'أكمل إعدادات الحساب لتتمكن من استخدام هذه الخاصية'

/**
 * Account gate for logged-in merchants.
 * OTP login saves the mobile number → profile_completed becomes true → prices & cart unlock.
 * Optional name/company can still be filled later in /account.
 */
export default function useAccountGate() {
  const { data: profile } = useProfile()
  const { notify } = useCart()

  // Block cart/favorites only when we know the profile is incomplete (no mobile on record).
  const locked = profile ? !profile.profile_completed : false

  const guard = (fn) => (...args) => {
    if (locked) {
      notify(GATE_MESSAGE)
      return
    }
    return fn?.(...args)
  }

  return { locked, guard }
}
