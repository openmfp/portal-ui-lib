import {
  LUIGI_APP_SWITCHER_CONFIG_SERVICE_INJECTION_TOKEN,
  LUIGI_NODE_CHANGE_HOOK_SERVICE_INJECTION_TOKEN,
  LUIGI_USER_PROFILE_CONFIG_SERVICE_INJECTION_TOKEN,
} from '../../injection-tokens';
import { LuigiNode } from '../../models';
import { buildViewGroups } from '../../utilities/build-view-groups';
import { IntentNavigationService } from '../luigi-nodes/intent-navigation.service';
import { LuigiNodesService } from '../luigi-nodes/luigi-nodes.service';
import { NodesProcessingService } from '../luigi-nodes/nodes-processing.service';
import { EnvConfigService } from '../portal';
import { AppSwitcherConfigService } from './app-switcher-config.service';
import { GlobalContextConfigService } from './global-context-config.service';
import { HeaderBarService } from './luigi-breadcrumb-config.service';
import { NodeChangeHookConfigService } from './node-change-hook-config.service';
import { UserProfileConfigService } from './user-profile-config.service';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NavigationConfigService {
  private envConfigService = inject(EnvConfigService);
  private luigiNodesService = inject(LuigiNodesService);
  private intentNavigationService = inject(IntentNavigationService);
  private navigationGlobalContextConfigService = inject(
    GlobalContextConfigService,
  );
  private userProfileConfigService = inject<UserProfileConfigService>(
    LUIGI_USER_PROFILE_CONFIG_SERVICE_INJECTION_TOKEN as any,
    { optional: true },
  );
  private appSwitcherConfigService = inject<AppSwitcherConfigService>(
    LUIGI_APP_SWITCHER_CONFIG_SERVICE_INJECTION_TOKEN as any,
    { optional: true },
  );
  private nodeChangeHookConfigService = inject<NodeChangeHookConfigService>(
    LUIGI_NODE_CHANGE_HOOK_SERVICE_INJECTION_TOKEN as any,
    { optional: true },
  );
  private nodesProcessingService = inject(NodesProcessingService);
  private headerBarService = inject(HeaderBarService);

  async getNavigationConfig(childrenByEntity: Record<string, LuigiNode[]>) {
    const envConfig = await this.envConfigService.getEnvConfig();
    const allNodes = Object.values(childrenByEntity).reduce(
      (accumulator, value) => accumulator.concat(value),
      [],
    );
    const context =
      await this.navigationGlobalContextConfigService.getGlobalContext();
    const luigiNodes =
      await this.nodesProcessingService.processNodes(childrenByEntity);

    return {
      nodes: luigiNodes,
      viewGroupSettings: buildViewGroups(allNodes),
      appSwitcher: this.appSwitcherConfigService?.getAppSwitcher(luigiNodes),
      globalContext: context,
      profile: await this.userProfileConfigService?.getProfile(),
      addNavHrefs: true,
      contextSwitcher: undefined,
      nodeAccessibilityResolver: this.luigiNodesService.nodePolicyResolver,
      validWebcomponentUrls: envConfig.validWebcomponentUrls,
      intentMapping: this.intentNavigationService.buildIntentMappings(allNodes),
      nodeChangeHook: (prevNode: any, nextNode: any, ctx: any) => {
        this.nodeChangeHookConfigService?.nodeChangeHook(
          prevNode,
          nextNode,
          ctx.currentContext,
        );
      },
      breadcrumbs: await this.headerBarService.getConfig(),
    };
  }
}
