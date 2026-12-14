import { ArrowLeft, Check, KeyRound, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, updateProfile, changePassword } = useAuth()

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  })

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', phone: user.phone || '' })
    }
  }, [user])
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })

  const [profileStatus, setProfileStatus] = useState('')
  const [profileError, setProfileError] = useState('')
  const [passwordStatus, setPasswordStatus] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isSavingPassword, setIsSavingPassword] = useState(false)

  async function handleProfileSubmit(e) {
    e.preventDefault()
    setIsSavingProfile(true)
    setProfileStatus('')
    setProfileError('')
    try {
      await updateProfile(profileForm)
      setProfileStatus('Profile information updated successfully.')
      setTimeout(() => setProfileStatus(''), 3000)
    } catch (err) {
      setProfileError(err.response?.data?.detail || 'Failed to update profile.')
    } finally {
      setIsSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault()
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordError('New passwords do not match.')
      return
    }
    if (passwordForm.new_password.length < 8) {
      setPasswordError('New password must be at least 8 characters long.')
      return
    }
    setIsSavingPassword(true)
    setPasswordStatus('')
    setPasswordError('')
    try {
      await changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      })
      setPasswordStatus('Password changed successfully.')
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' })
      setTimeout(() => setPasswordStatus(''), 3000)
    } catch (err) {
      setPasswordError(err.response?.data?.detail || 'Failed to update password.')
    } finally {
      setIsSavingPassword(false)
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-5 py-12 lg:px-10 lg:py-20">
      <div className="border-b border-[#d6d0c6] pb-8">
        <Link to="/account" className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#6d7d75] hover:text-[#19332c]">
          <ArrowLeft size={13} /> Back to account
        </Link>
        <h1 className="font-serif text-5xl tracking-[-0.04em]">Your Profile</h1>
        <p className="mt-3 text-sm text-[#6d7d75]">Manage your personal details and account credentials.</p>
      </div>

      <div className="mt-10 grid gap-12 md:grid-cols-2">
        {/* Personal Details Form */}
        <div className="border border-[#d6d0c6] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c96e4b]">
            <User size={16} /> Personal Information
          </div>

          <form onSubmit={handleProfileSubmit} className="mt-6 space-y-5">
            <label className="block text-xs font-bold uppercase tracking-[0.14em]">
              Full name
              <input
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
              />
            </label>

            <label className="block text-xs font-bold uppercase tracking-[0.14em]">
              Email address
              <input
                disabled
                value={user?.email || ''}
                className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none opacity-60 cursor-not-allowed"
              />
              <span className="text-[10px] text-[#6d7d75]">Email address cannot be modified.</span>
            </label>

            <label className="block text-xs font-bold uppercase tracking-[0.14em]">
              Phone number
              <input
                placeholder="+91 98765 43210"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
              />
            </label>

            {profileStatus && (
              <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <Check size={14} /> {profileStatus}
              </p>
            )}
            {profileError && <p className="text-xs font-semibold text-[#c96e4b]">{profileError}</p>}

            <button
              type="submit"
              disabled={isSavingProfile}
              className="mt-4 w-full bg-[#19332c] py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#f6f2eb] hover:bg-[#254d42] transition disabled:opacity-50"
            >
              {isSavingProfile ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="border border-[#d6d0c6] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c96e4b]">
            <KeyRound size={16} /> Security & Password
          </div>

          <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-5">
            <label className="block text-xs font-bold uppercase tracking-[0.14em]">
              Current Password
              <input
                required
                type="password"
                value={passwordForm.current_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
              />
            </label>

            <label className="block text-xs font-bold uppercase tracking-[0.14em]">
              New Password
              <input
                required
                type="password"
                minLength={8}
                value={passwordForm.new_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
              />
            </label>

            <label className="block text-xs font-bold uppercase tracking-[0.14em]">
              Confirm New Password
              <input
                required
                type="password"
                minLength={8}
                value={passwordForm.confirm_password}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
              />
            </label>

            {passwordStatus && (
              <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <Check size={14} /> {passwordStatus}
              </p>
            )}
            {passwordError && <p className="text-xs font-semibold text-[#c96e4b]">{passwordError}</p>}

            <button
              type="submit"
              disabled={isSavingPassword}
              className="mt-4 w-full bg-[#19332c] py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#f6f2eb] hover:bg-[#254d42] transition disabled:opacity-50"
            >
              {isSavingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
