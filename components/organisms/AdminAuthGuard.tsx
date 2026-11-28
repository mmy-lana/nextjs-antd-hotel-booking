'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Alert, Button, Card, Input, Typography } from 'antd';
import { LockOutlined } from '@ant-design/icons';

import { DEMO_STAFF_PASSKEY } from '@/lib/utils/demoAccess';

const { Title, Text, Paragraph } = Typography;

/** Session key holding the staff unlock flag for this browser tab. */
const ADMIN_SESSION_KEY = 'aura_cove_staff_session';

/**
 * The barrier is a **demonstration gate, not an authentication system**. The demo code
 * comes from `lib/utils/demoAccess.ts` (rotated; overridable at build time via
 * `NEXT_PUBLIC_DEMO_STAFF_PASSKEY`), ships in the client bundle, and is shown on the
 * lock screen on purpose. The inventory it "protects" lives in this browser's
 * localStorage, so anyone can read it, bypass it, or query the same data directly. It
 * exists to keep the console out of a guest's way and to keep guest PII out of casual
 * view during a demo. A production deployment must replace it with a real server-side
 * session (verified credentials over HTTPS, httpOnly cookie, role checks on every
 * request) — see README §8.
 */

export interface AdminAuthGuardProps {
  /** Console surface protected by the gate. */
  children: ReactNode;
}

/**
 * Client barrier in front of the staff console.
 *
 * Renders nothing until the session flag has been read, so the console never flashes
 * its contents to an unauthenticated visitor before the guard resolves.
 */
export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setAuthenticated(sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active');
    setHydrated(true);
  }, []);

  const handleLogin = useCallback(() => {
    if (passkey.trim() === DEMO_STAFF_PASSKEY) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
      setAuthenticated(true);
      setError(false);
      return;
    }
    setError(true);
  }, [passkey]);

  const handleSignOut = useCallback(() => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAuthenticated(false);
    setPasskey('');
    setError(false);
  }, []);

  if (!hydrated) {
    return null;
  }

  if (!authenticated) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--resort-sand)',
          padding: 24,
        }}
      >
        <Card
          style={{
            maxWidth: 420,
            width: '100%',
            borderRadius: 'var(--resort-radius-lg)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
          }}
          styles={{ body: { padding: 32 } }}
        >
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <span style={{ fontSize: 32, color: 'var(--resort-bronze)', display: 'inline-block' }}>
              <LockOutlined />
            </span>
            <Title level={3} style={{ marginTop: 12, marginBottom: 4 }}>
              Staff Access Control
            </Title>
            <Paragraph style={{ color: 'var(--resort-stone)', fontSize: 13 }}>
              Enter the staff authorisation passkey to open console inventory and guest records.
            </Paragraph>
          </div>

          <Alert
            type="info"
            showIcon
            title="Demonstration barrier — not authentication"
            description="This gate is a demo obstacle only: records live in this browser's localStorage and every staff action runs on the client. A production deployment needs real server-side authentication."
            style={{ marginBottom: 16 }}
            data-testid="admin-demo-notice"
          />

          {error ? (
            <Alert
              type="error"
              showIcon
              title="Invalid authorisation"
              description="The supplied staff credentials do not grant access."
              style={{ marginBottom: 16 }}
              data-testid="admin-auth-error"
            />
          ) : null}

          <Input.Password
            size="large"
            placeholder="Staff passkey"
            aria-label="Staff passkey"
            autoComplete="off"
            value={passkey}
            onChange={(event) => {
              setPasskey(event.target.value);
              setError(false);
            }}
            onPressEnter={handleLogin}
            style={{ marginBottom: 16 }}
            data-testid="admin-passkey"
          />

          <Button type="primary" block size="large" onClick={handleLogin} data-testid="admin-authorize">
            Authorise terminal
          </Button>

          <Text
            style={{
              display: 'block',
              textAlign: 'center',
              marginTop: 16,
              fontSize: 11,
              color: 'var(--resort-stone)',
            }}
          >
            Demonstration code (public, not a secret): {DEMO_STAFF_PASSKEY}
          </Text>
        </Card>
      </div>
    );
  }

  return (
    <div data-testid="admin-authenticated">
      <div
        className="no-print"
        style={{
          margin: '8px 24px 0',
          padding: '8px 12px',
          borderRadius: 'var(--resort-radius-sm)',
          border: '1px solid var(--resort-bronze)',
          background: 'rgba(178, 138, 98, 0.1)',
          fontSize: 12,
          color: 'var(--resort-taupe)',
        }}
        data-testid="admin-demo-banner"
      >
        Demonstration console — guest records are stored in this browser only and the lock screen is
        a demo barrier, not authentication.
      </div>
      <div
        className="no-print"
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '8px 24px 0',
        }}
      >
        <Button onClick={handleSignOut} style={{ minHeight: 44 }} data-testid="admin-sign-out">
          End staff session
        </Button>
      </div>
      {children}
    </div>
  );
}