import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage({ onNotify }) {
  const { user, refreshProfile } = useAuth();
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.student?.phone || '',
        address: user.student?.address || '',
      });
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.firstName.trim() || !profileForm.lastName.trim()) {
      onNotify?.('error', 'First and last name are required.');
      return;
    }

    setSavingProfile(true);
    try {
      await api.updateMe({
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        phone: profileForm.phone.trim(),
        address: profileForm.address.trim(),
      });
      await refreshProfile();
      onNotify?.('success', 'Profile information updated.');
    } catch (error) {
      onNotify?.('error', error.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      onNotify?.('error', 'New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onNotify?.('success', 'Password changed successfully.');
    } catch (error) {
      onNotify?.('error', error.message || 'Failed to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="two-col-grid">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Profile Information</h2>
            <p className="card-subtitle">
              Signed in as {user?.email} ({user?.role})
            </p>
          </div>
        </div>
        <form className="card-body" onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-field">
            <label className="form-label" htmlFor="profFirst">First Name</label>
            <input
              id="profFirst"
              className="input"
              value={profileForm.firstName}
              onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="profLast">Last Name</label>
            <input
              id="profLast"
              className="input"
              value={profileForm.lastName}
              onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
            />
          </div>

          {user?.student ? (
            <>
              <div className="form-field">
                <label className="form-label" htmlFor="profPhone">Phone Number</label>
                <input
                  id="profPhone"
                  className="input"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="profAddress">Campus / Mailing Address</label>
                <textarea
                  id="profAddress"
                  className="textarea"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                />
              </div>
            </>
          ) : null}

          <div>
            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Security &amp; Password</h2>
            <p className="card-subtitle">Passwords are hashed with bcrypt (12 salt rounds)</p>
          </div>
        </div>
        <form className="card-body" onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-field">
            <label className="form-label" htmlFor="curPass">Current Password</label>
            <input
              id="curPass"
              type="password"
              className="input"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="newPass">New Password</label>
            <input
              id="newPass"
              type="password"
              className="input"
              placeholder="Min 8 chars, upper, lower, number"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="confPass">Confirm New Password</label>
            <input
              id="confPass"
              type="password"
              className="input"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
            />
          </div>

          <div>
            <button type="submit" className="btn btn-primary" disabled={savingPassword}>
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

