import { LUIGI_STATIC_SETTINGS_CONFIG_SERVICE_INJECTION_TOKEN } from '../../injection-tokens';
import { I18nService } from '../i18n.service';
import { LuigiCoreService } from '../luigi-core.service';
import { IframeService } from './iframe.service';
import {
  StaticSettingsConfigService,
  StaticSettingsConfigServiceImpl,
} from './static-settings-config.service';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MockedObject } from 'vitest';
import { mock } from 'vitest-mock-extended';

describe('StaticSettingsConfigServiceImpl', () => {
  let service: StaticSettingsConfigServiceImpl;
  let iframeServiceMock: MockedObject<IframeService>;
  let i18nServiceMock: MockedObject<I18nService>;
  let luigiCoreServiceMock: MockedObject<LuigiCoreService>;
  let customStaticSettingsConfigServiceMock: MockedObject<StaticSettingsConfigService>;

  let interceptFunction: (...args: any[]) => void;

  beforeEach(() => {
    iframeServiceMock = mock();
    i18nServiceMock = mock();
    luigiCoreServiceMock = mock();
    customStaticSettingsConfigServiceMock = mock();
    interceptFunction = () => undefined;
    iframeServiceMock.iFrameCreationInterceptor.mockReturnValue(
      interceptFunction,
    );
    luigiCoreServiceMock.isFeatureToggleActive.mockReturnValue(false);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        { provide: IframeService, useValue: iframeServiceMock },
        { provide: I18nService, useValue: i18nServiceMock },
        { provide: LuigiCoreService, useValue: luigiCoreServiceMock },
        {
          provide: LUIGI_STATIC_SETTINGS_CONFIG_SERVICE_INJECTION_TOKEN,
          useValue: customStaticSettingsConfigServiceMock,
        },
        StaticSettingsConfigServiceImpl,
      ],
    });

    service = TestBed.inject<StaticSettingsConfigServiceImpl>(
      StaticSettingsConfigServiceImpl,
    );
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getStaticSettingsConfig', () => {
    it.each([false, true])(
      'should return the correct configuration with MFP logo when Vega is %s',
      async (vegaEnabled) => {
        luigiCoreServiceMock.isFeatureToggleActive.mockReturnValue(vegaEnabled);
        const config = await service.getStaticSettingsConfig();

        expect(config).toEqual({
          header: {
            title: 'OpenMFP Portal',
            logo: 'assets/images/logo.png',
            favicon: 'assets/images/favicon.ico',
          },
          experimental: {
            btpToolLayout: false,
            globalNav: true,
          },
          btpToolLayout: false,
          ...(vegaEnabled
            ? { profileType: 'vega', sideNav: { style: 'vega' } }
            : {}),
          responsiveNavigation: 'Fiori3',
          globalSideNavigation: true,
          featureToggles: {
            queryStringParam: 'ft',
          },
          appLoadingIndicator: {
            hideAutomatically: true,
          },
          iframeCreationInterceptor: interceptFunction,
          customTranslationImplementation: i18nServiceMock,
        });
      },
    );

    it('should merge and override default config with custom settings', async () => {
      const customConfig = {
        header: {
          title: 'Custom Portal Title',
          logo: 'assets/custom-logo.svg',
          favicon: 'assets/custom-favicon.ico',
        },
        experimental: {
          btpToolLayout: true,
          customFeature: true,
        },
        btpToolLayout: true,
        additionalSetting: 'value',
      };

      customStaticSettingsConfigServiceMock.getStaticSettingsConfig.mockResolvedValue(
        customConfig,
      );

      const config = await service.getStaticSettingsConfig();

      expect(config).toEqual({
        header: {
          title: 'Custom Portal Title',
          logo: 'assets/custom-logo.svg',
          favicon: 'assets/custom-favicon.ico',
        },
        experimental: {
          btpToolLayout: true,
          customFeature: true,
        },
        btpToolLayout: true,
        responsiveNavigation: 'Fiori3',
        globalSideNavigation: true,
        featureToggles: {
          queryStringParam: 'ft',
        },
        appLoadingIndicator: {
          hideAutomatically: true,
        },
        iframeCreationInterceptor: interceptFunction,
        customTranslationImplementation: i18nServiceMock,
        additionalSetting: 'value',
      });
    });
  });
});
