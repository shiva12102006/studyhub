/**
 * @format
 */

import React from 'react';
import {Alert} from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('react-native-safe-area-context', () => {
  const ReactActual = require('react');
  const {View} = require('react-native');
  return {
    SafeAreaProvider: ({children}: {children: React.ReactNode}) =>
      ReactActual.createElement(View, null, children),
    SafeAreaView: ({
      children,
      style,
    }: {
      children: React.ReactNode;
      style?: object;
    }) => ReactActual.createElement(View, {style}, children),
    useSafeAreaInsets: () => ({top: 0, right: 0, bottom: 0, left: 0}),
  };
});

jest.setTimeout(15000);

describe('StudyVault PDF Reader Mini-Project', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | null = null;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline in test'));
  });

  afterEach(async () => {
    if (renderer) {
      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
      renderer = null;
    }
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('shows animated SplashScreen on launch and opens app after 5 seconds', async () => {
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer!.root;
    expect(root.findAllByProps({testID: 'splash-screen'}).length).toBeGreaterThan(0);

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(5200);
    });

    expect(root.findAllByProps({testID: 'splash-screen'}).length).toBe(0);
  });

  test('renders PDF library in guest mode and blocks PDF opening until Email OTP login', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(5200);
    });

    const root = renderer!.root;
    const guestBannerNodes = root.findAll(
      node =>
        typeof node.props.children === 'string' &&
        node.props.children.includes('PDFs Locked in Guest Mode'),
    );
    expect(guestBannerNodes.length).toBeGreaterThan(0);

    const firstCard = root.findByProps({testID: 'material-card-mat-1'});
    await ReactTestRenderer.act(async () => {
      firstCard.props.onPress();
    });

    expect(alertSpy).toHaveBeenCalledWith(
      'Email OTP Verification Required',
      expect.stringContaining('Please register with your Email'),
      expect.any(Array),
    );
  });

  test('allows only one Admin to register with Email OTP and blocks a second Admin', async () => {
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(5200);
    });

    const root = renderer!.root;

    // Open Auth modal and switch to Register -> Admin
    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'header-login-btn'}).props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'auth-tab-register'}).props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'role-option-admin'}).props.onPress();
    });

    await ReactTestRenderer.act(async () => {
      root
        .findByProps({testID: 'register-name-input'})
        .props.onChangeText('Chief Manager');
      root
        .findByProps({testID: 'register-email-input'})
        .props.onChangeText('admin@studyvault.edu');
    });

    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'send-otp-btn'}).props.onPress();
    });

    // Read generated OTP from the simulated email banner and verify
    const otpCodeNode = root.findAll(
      node =>
        typeof node.props.children === 'string' &&
        /^\d{4}$/.test(node.props.children),
    )[0];
    const otp = String(otpCodeNode.props.children);

    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'otp-code-input'}).props.onChangeText(otp);
    });
    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'verify-otp-btn'}).props.onPress();
    });

    // Logout and try registering a second Admin
    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'header-logout-btn'}).props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'header-login-btn'}).props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'auth-tab-register'}).props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'role-option-admin'}).props.onPress();
    });

    const limitNotice = root.findAll(
      node =>
        typeof node.props.children === 'string' &&
        node.props.children.includes('Single Admin Limit Reached'),
    );
    expect(limitNotice.length).toBeGreaterThan(0);
  });

  test('opens App Updates modal from header button', async () => {
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(5200);
    });

    const root = renderer!.root;
    await ReactTestRenderer.act(async () => {
      root.findByProps({testID: 'header-ota-btn'}).props.onPress();
    });

    const otaTitleNodes = root.findAll(
      node =>
        typeof node.props.children === 'string' &&
        node.props.children.includes('App Updates'),
    );
    expect(otaTitleNodes.length).toBeGreaterThan(0);
  });
});
