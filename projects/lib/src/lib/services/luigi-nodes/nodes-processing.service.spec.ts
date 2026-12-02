import {
  LUIGI_CUSTOM_NODE_CONTEXT_PROCESSING_SERVICE_INJECTION_TOKEN,
  LUIGI_NODES_CUSTOM_GLOBAL_SERVICE_INJECTION_TOKEN,
} from '../../injection-tokens';
import {
  EntityDefinition,
  LuigiNode,
  NodeContext,
  PortalConfig,
} from '../../models';
import { providePortal } from '../../portal-providers';
import { LuigiCoreService } from '../luigi-core.service';
import { ConfigService } from '../portal';
import { LocalConfigurationServiceImpl } from './local-configuration.service';
import { LuigiNodesService } from './luigi-nodes.service';
import { NodeContextProcessingService } from './node-context-processing.service';
import { NodesProcessingService } from './nodes-processing.service';
import { VPNService } from './vpn.service';
import { TestBed } from '@angular/core/testing';
import { MockedFunction } from 'vitest';

describe('NodesProcessingService', () => {
  let service: NodesProcessingService;
  let luigiNodesService: LuigiNodesService;
  let localConfigurationService: LocalConfigurationServiceImpl;
  let luigiCoreService: LuigiCoreService;
  let configService: ConfigService;
  let nodeContextProcessingService: NodeContextProcessingService;
  const customGlobalNodesService = { getCustomGlobalNodes: vi.fn() } as any;
  let vpnService: VPNService;
  const entityName = 'myentity';

  const homeChildren: LuigiNode[] = [
    {
      label: 'home1',
      pathSegment: '',
      viewUrl: '',
      context: {} as NodeContext,
    },
  ];
  const projectChildren: LuigiNode[] = [
    {
      label: 'project1',
      pathSegment: '',
      viewUrl: '',
      context: {} as NodeContext,
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        providePortal(),
        {
          provide: LUIGI_CUSTOM_NODE_CONTEXT_PROCESSING_SERVICE_INJECTION_TOKEN,
          useValue: { processNodeContext: vi.fn() },
        },
        {
          provide: LUIGI_NODES_CUSTOM_GLOBAL_SERVICE_INJECTION_TOKEN,
          useValue: customGlobalNodesService,
        },
        {
          provide: VPNService,
          useValue: {
            whenReady: vi.fn().mockResolvedValue(undefined),
            applyNetworkVisibility: vi.fn((node) => node),
          },
        },
      ],
    }).compileComponents();

    service = TestBed.inject(NodesProcessingService);
    luigiCoreService = TestBed.inject(LuigiCoreService);
    luigiNodesService = TestBed.inject(LuigiNodesService);
    localConfigurationService = TestBed.inject(LocalConfigurationServiceImpl);
    configService = TestBed.inject(ConfigService);
    vpnService = TestBed.inject(VPNService);
    nodeContextProcessingService = TestBed.inject(
      LUIGI_CUSTOM_NODE_CONTEXT_PROCESSING_SERVICE_INJECTION_TOKEN as any,
    );

    const portalConfig: PortalConfig = {
      providers: [{ nodes: [], creationTimestamp: '' }],
    } as unknown as PortalConfig;

    luigiCoreService.isFeatureToggleActive = vi.fn().mockReturnValue(true);
    luigiCoreService.resetLuigi = vi.fn();
    luigiCoreService.getGlobalContext = vi.fn();
    luigiCoreService.showAlert = vi.fn();
    luigiCoreService.getConfigValue = vi.fn().mockReturnValue(undefined);
    luigiCoreService.setCurrentLocale = vi.fn();
    Object.defineProperty(luigiCoreService, 'config', {
      get: vi.fn(() => ({
        settings: { btpToolLayout: true },
      })),
      configurable: true,
    });

    vi.spyOn(configService, 'getPortalConfig').mockResolvedValue(portalConfig);

    const entityConfig = { providers: [], entityContext: {} };
    vi.spyOn(configService, 'getEntityConfig').mockResolvedValue(entityConfig);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('processNodes should build and flag global nodes and sort', async () => {
    // Arrange
    const baseCtx = {
      portalContext: {},
      userId: 'u',
      userEmail: 'e',
      token: 't',
      portalBaseUrl: 'x',
    } as any;

    const globalNode: LuigiNode = {
      pathSegment: 'g1',
      entityType: 'global' as any,
      context: { ...baseCtx, entityContext: { a: 1 } } as any,
    };
    const topNavNode: LuigiNode = {
      pathSegment: 't1',
      entityType: 'global-topnav' as any,
      context: { ...baseCtx } as any,
    };
    const customNode: LuigiNode = {
      pathSegment: 'c1',
      entityType: 'global' as any,
      hideFromNav: true,
      context: { ...baseCtx } as any,
    };
    customGlobalNodesService.getCustomGlobalNodes = vi
      .fn()
      .mockResolvedValue([customNode]);

    const childrenByEntity: Record<string, LuigiNode[]> = {
      global: [globalNode],
      'global.topnav': [topNavNode],
    } as any;

    const originalCtx = globalNode.context;

    // Act
    const res = await service.processNodes(childrenByEntity);
    // Assert
    expect(res.length).toBe(3);
    // new object assigned
    expect(globalNode.context).not.toBe(originalCtx);
    // global flag only for real global and not hidden
    expect(globalNode['globalNav']).toBe(true);
    expect(topNavNode['globalNav']).toBe(false);
    expect(customNode['globalNav']).toBe(false);
  });

  it('processNodes should await VPN readiness and apply network visibility to global nodes', async () => {
    const globalNode: LuigiNode = {
      pathSegment: 'g1',
      entityType: 'global' as any,
      context: {} as NodeContext,
    };
    const convertedNode: LuigiNode = {
      pathSegment: 'g1',
      entityType: 'global' as any,
      context: {} as NodeContext,
      children: [],
    };
    customGlobalNodesService.getCustomGlobalNodes = vi
      .fn()
      .mockResolvedValue([]);
    vi.mocked(vpnService.applyNetworkVisibility).mockReturnValueOnce(
      convertedNode,
    );

    const res = await service.processNodes({ global: [globalNode] });

    expect(vpnService.whenReady).toHaveBeenCalled();
    expect(vpnService.applyNetworkVisibility).toHaveBeenCalledWith(
      expect.objectContaining({ pathSegment: 'g1', globalNav: true }),
    );
    expect(res).toHaveLength(1);
    expect(res[0]).toBe(convertedNode);
  });

  it('processNodes should apply network visibility after the global node children provider is set', async () => {
    const globalNode: LuigiNode = {
      pathSegment: 'g1',
      entityType: 'global' as any,
      context: {} as NodeContext,
      defineEntity: { id: 'internal-entity' },
    };
    let childrenAtConversion: LuigiNode['children'];
    customGlobalNodesService.getCustomGlobalNodes = vi
      .fn()
      .mockResolvedValue([]);
    vi.mocked(vpnService.applyNetworkVisibility).mockImplementationOnce(
      (node) => {
        childrenAtConversion = node.children;
        return node;
      },
    );

    await service.processNodes({ global: [globalNode] });

    expect(childrenAtConversion).toBeTypeOf('function');
  });

  it('applyEntityChildrenRecursively should unset children for virtualTree nodes', () => {
    const node: LuigiNode = {
      pathSegment: 'v',
      virtualTree: true,
      children: [{ pathSegment: 'child' }],
    } as any;
    service.applyEntityChildrenRecursively(node, {}, '');
    expect(node.children).toBeUndefined();
  });

  it('should return a promise resolving entity nodes', async () => {
    // Arrange
    const retrieveEntityChildrenSpy = vi
      .spyOn(luigiNodesService, 'retrieveEntityChildren')
      .mockResolvedValue([]);

    const myentityId = 'someid';
    const userid = 'user';
    const entityNode: LuigiNode = {
      defineEntity: {
        id: entityName,
        dynamicFetchId: entityName,
        contextKey: 'myentityId',
      },
      context: {} as NodeContext,
    };

    const childrenByEntity = {
      home: homeChildren,
      myentity: projectChildren,
    };

    // Act
    await service.entityChildrenProvider(
      entityNode,
      { myentityId, userid },
      childrenByEntity,
      [],
      entityName,
    );

    // Assert
    expect(retrieveEntityChildrenSpy).toHaveBeenCalledWith(
      {
        contextKey: 'myentityId',
        dynamicFetchId: entityName,
        id: entityName,
      },
      { myentity: myentityId, user: userid },
    );
  });

  it('should add parent entity ids to fetch context', async () => {
    // Arrange
    const retrieveEntityChildrenSpy = vi
      .spyOn(luigiNodesService, 'retrieveEntityChildren')
      .mockResolvedValue([]);

    const userid = 'user';

    const entityNode: LuigiNode = {
      defineEntity: {
        id: 'mysubentity',
        dynamicFetchId: 'mysubentity',
        contextKey: 'mysubentityId',
      },
      context: {} as NodeContext,
    };
    (entityNode as any).parent = {
      defineEntity: {
        id: 'myparententity',
        dynamicFetchId: 'myparententity',
        contextKey: 'myparententityId',
      },
      parent: {
        defineEntity: {
          id: 'mygrandparententity',
          dynamicFetchId: 'mygrandparententity',
          contextKey: 'mygrandparententityId',
        },
        context: {} as NodeContext,
      },
    };

    // Act
    const ctx = {
      mysubentityId: 'someid',
      myparententityId: 'parentid',
      mygrandparententityId: 'opa',
      userid,
    };
    await service.entityChildrenProvider(entityNode, ctx, {}, [], entityName);

    // Assert
    expect(retrieveEntityChildrenSpy).toHaveBeenCalledWith(
      {
        contextKey: 'mysubentityId',
        dynamicFetchId: 'mysubentity',
        id: 'mysubentity',
      },
      {
        mysubentity: 'someid',
        myparententity: 'parentid',
        mygrandparententity: 'opa',
        user: userid,
      },
    );
    expect(
      nodeContextProcessingService.processNodeContext,
    ).toHaveBeenCalledWith('someid', entityNode, ctx);
  });

  describe('entity children', () => {
    beforeEach(() => {
      vi.spyOn(
        localConfigurationService,
        'replaceServerNodesWithLocalOnes',
      ).mockImplementation((nodes: LuigiNode[]) => {
        return Promise.resolve(nodes);
      });
    });

    it('should apply entity children recursively', async () => {
      // Arrange
      const subsubchildren: Record<string, LuigiNode[]> = {
        someId: [
          {
            pathSegment: 'subsub',
            entityType: 'myentity.subentity.subsub',
            context: {} as NodeContext,
          },
        ],
        someOtherId: [
          {
            pathSegment: 'othersubsub',
            entityType: 'myentity.subentity.subsub',
            context: {} as NodeContext,
          },
        ],
      };

      vi.spyOn(luigiNodesService, 'retrieveEntityChildren').mockImplementation(
        (
          _entityDefinition: EntityDefinition,
          additionalContext?: Record<string, string>,
        ) => {
          return Promise.resolve(
            subsubchildren[additionalContext?.['subsub'] ?? ''] || [],
          );
        },
      );

      const childrenByEntity: Record<string, LuigiNode[]> = {
        home: homeChildren,
        myentity: projectChildren,
        'myentity.subentity': [
          {
            pathSegment: 'subentityextension',
            defineEntity: {
              id: 'subsub',
              dynamicFetchId: 'subsub',
              contextKey: 'id',
            },
            context: {} as NodeContext,
          },
        ],
      };

      const rootNode: LuigiNode = {
        pathSegment: 'random',
        context: {} as NodeContext,
        children: [
          {
            pathSegment: 'random',
            context: {} as NodeContext,
            defineEntity: {
              id: entityName,
            },
            children: [
              {
                pathSegment: 'directChild1',
                context: {} as NodeContext,
                children: [
                  {
                    pathSegment: 'subentity',
                    context: {} as NodeContext,
                    defineEntity: {
                      id: 'subentity',
                    },
                  },
                ],
              },
            ],
          },
        ],
      };

      // Act
      service.applyEntityChildrenRecursively(rootNode, childrenByEntity, '');

      // Assert
      expect(Array.isArray(rootNode.children)).toBeFalsy();
      expect(
        Array.isArray(
          (rootNode.children as (context?: any) => any)({}).children,
        ),
      ).toBeFalsy();
      const entity = await (rootNode.children as (context?: any) => any)({});
      const entityChildren = await entity[0].children({});
      expect(entityChildren.length).toBe(projectChildren.length + 1);
      expect(entityChildren[0].pathSegment).toEqual('directChild1');
      const subEntityChildren = await (
        await entityChildren[0].children({})
      )[0].children({});
      expect(subEntityChildren[0].pathSegment).toEqual('subentityextension');
      const subsubChildren = await subEntityChildren[0].children({
        id: 'someId',
      });
      expect(subsubChildren[0].pathSegment).toEqual('subsub');
      const subsubChildren2 = await subEntityChildren[0].children({
        id: 'someOtherId',
      });
      expect(subsubChildren2[0].pathSegment).toEqual('othersubsub');
      const subsubChildren3 = await subEntityChildren[0].children({
        id: 'idwithoutchildren',
      });
      expect(subsubChildren3.length).toEqual(0);
    });

    it('should filter children based on entity context', async () => {
      const rootNode: LuigiNode = {
        pathSegment: 'random',
        context: {} as NodeContext,
        defineEntity: {
          id: entityName,
          contextKey: entityName,
          dynamicFetchId: entityName,
        },
        children: [
          {
            pathSegment: 'directChild1',
            visibleForEntityContext: {
              myentity: {
                foo: 'bar1',
              },
            },
            context: {} as NodeContext,
            children: [
              {
                pathSegment: 'grandChild1',
                visibleForEntityContext: {
                  myentity: {
                    foo: 'bar2',
                  },
                },
                context: {} as NodeContext,
              },
            ],
          },
          {
            pathSegment: 'directChild2',
            visibleForEntityContext: {
              myentity: {
                foo: 'bar2',
              },
            },
            context: {} as NodeContext,
          },
        ],
        compound: {},
      };

      const childrenByEntity = {
        myentity: [
          {
            pathSegment: 'entityChild1',
            visibleForEntityContext: {
              myentity: {
                foo: 'bar1',
              },
            },
            context: {} as NodeContext,
          },
        ],
      };

      vi.spyOn(configService, 'getEntityConfig').mockResolvedValue({
        providers: [],
        entityContext: { foo: 'bar1' },
      });

      service.applyEntityChildrenRecursively(rootNode, childrenByEntity, '');

      const rootChildren =
        rootNode.children instanceof Function
          ? await rootNode.children({})
          : rootNode.children;
      expect(rootChildren).toMatchObject([
        { pathSegment: 'directChild1' },
        { pathSegment: 'entityChild1' },
      ]);
      const rootChildrenChildren =
        rootChildren?.[0]?.children instanceof Function
          ? await rootChildren[0].children({})
          : rootChildren?.[0]?.children;
      expect(rootChildrenChildren).toEqual([]);
    });

    it('should filter children based on context', async () => {
      const rootNode: LuigiNode = {
        pathSegment: 'random',
        context: {} as NodeContext,
        defineEntity: {
          id: entityName,
          contextKey: entityName,
          dynamicFetchId: entityName,
        },
        children: [
          {
            pathSegment: 'directChild1',
            visibleForContext: 'entityContext.myentity.foo == `bar1`',
            context: {} as NodeContext,
            children: [
              {
                pathSegment: 'grandChild1',
                visibleForContext: 'entityContext.myentity.foo == `bar2`',
                context: {} as NodeContext,
              },
            ],
          },
          {
            pathSegment: 'directChild2',
            visibleForContext: 'entityContext.myentity.foo == `bar2`',
            context: {} as NodeContext,
          },
        ],
      };

      const childrenByEntity = {
        myentity: [
          {
            pathSegment: 'entityChild1',
            visibleForEntityContext: {
              myentity: {
                foo: 'bar1',
              },
            },
            context: {} as NodeContext,
          },
        ],
      };

      vi.spyOn(configService, 'getEntityConfig').mockResolvedValue({
        providers: [],
        entityContext: { foo: 'bar1' },
      });

      service.applyEntityChildrenRecursively(rootNode, childrenByEntity, '');

      const rootChildren = await (rootNode.children as (context?: any) => any)(
        {},
      );
      expect(rootChildren).toMatchObject([
        { pathSegment: 'directChild1' },
        { pathSegment: 'entityChild1' },
      ]);
      expect(await rootChildren[0].children({})).toEqual([]);
    });

    it('should await VPN readiness and apply network visibility before custom processing', async () => {
      const rootNode: LuigiNode = {
        pathSegment: 'random',
        context: {} as NodeContext,
        children: [
          {
            pathSegment: 'directChild1',
            context: {} as NodeContext,
          },
        ],
      };

      service.applyEntityChildrenRecursively(rootNode, {}, '');

      const rootChildren = await (rootNode.children as (context?: any) => any)(
        {},
      );

      expect(vpnService.whenReady).toHaveBeenCalled();
      expect(vpnService.applyNetworkVisibility).toHaveBeenCalledWith(
        expect.objectContaining({ pathSegment: 'directChild1' }),
      );
      expect(rootChildren).toMatchObject([{ pathSegment: 'directChild1' }]);
    });

    it('should handle compound children: merge entity context and filter', async () => {
      const rootNode: LuigiNode = {
        pathSegment: 'root',
        defineEntity: {
          id: 'myentity',
          contextKey: 'myentity',
          dynamicFetchId: 'myentity',
        },
        compound: {
          children: [
            {
              pathSegment: 'keep',
              context: { entityContext: {} },
              visibleForContext: 'entityContext.foo == `bar`',
            } as any,
            {
              pathSegment: 'drop',
              context: { entityContext: {} },
              visibleForContext: 'entityContext.foo == `nope`',
            } as any,
          ],
        },
        context: { entityContext: { foo: 'bar' } },
      } as any;

      service.applyEntityChildrenRecursively(rootNode, {}, '');
      const compoundChildren = (rootNode as any).compound
        .children as LuigiNode[];
      expect(compoundChildren.length).toBe(1);
      expect(compoundChildren[0].pathSegment).toBe('keep');
      expect(compoundChildren[0]?.context?.entityContext?.foo).toBe('bar');
    });

    it('createChildrenList partitions dynamic children and merges by entity', async () => {
      const staticChild: LuigiNode = {
        pathSegment: 'static',
        context: {} as NodeContext,
      } as any;
      const entityNode: LuigiNode = {
        defineEntity: {
          id: 'typeA',
          dynamicFetchId: 'typeA',
          contextKey: 'id',
        },
        context: {} as NodeContext,
      } as any;
      const childrenByEntity: Record<string, LuigiNode[]> = {
        typeA: [staticChild],
        typeB: [
          {
            pathSegment: 'existingB',
            entityType: 'typeB',
            context: {} as NodeContext,
          } as any,
        ],
      } as any;

      vi.spyOn(luigiNodesService, 'retrieveEntityChildren').mockResolvedValue([
        { pathSegment: 'root1', entityType: 'typeA' } as any,
        { pathSegment: 'err', entityType: 'entity.error' as any } as any,
        staticChild,
        { pathSegment: 'childOfOther', entityType: 'typeB' } as any,
        { pathSegment: 'noType' } as any,
      ]);

      const list = await service.entityChildrenProvider(
        entityNode,
        { id: '1' },
        childrenByEntity,
        [],
        'typeA',
      );

      // Expect that list contains only root children category
      const segs = list.map((n) => n.pathSegment);
      expect(segs).toEqual(expect.arrayContaining(['static', 'root1', 'err']));
    });
  });

  it('processNodeDefineEntity should alert and throw when defineEntity is missing', () => {
    const node = { pathSegment: 'n1' } as LuigiNode;
    expect(() =>
      (service as any).processNodeDefineEntity(node, {}, '', []),
    ).toThrow('Node defineEntity is missing');
    expect(luigiCoreService.showAlert).toHaveBeenCalledWith({
      text: 'Node defineEntity is missing',
      type: 'error',
    });
  });

  it('entityChildrenProvider should use static path when dynamicFetchId is missing', async () => {
    const directChild: LuigiNode = {
      pathSegment: 'direct',
      context: {} as NodeContext,
    } as any;
    const entityNode: LuigiNode = {
      defineEntity: { id: 'typeA' },
      context: {} as NodeContext,
    } as any;
    const childrenByEntity = { typeA: [{ pathSegment: 'byEntity' } as any] };

    const list = await service.entityChildrenProvider(
      entityNode,
      {},
      childrenByEntity as any,
      [directChild],
      'typeA',
    );

    const segs = list.map((n) => n.pathSegment);
    expect(segs).toEqual(expect.arrayContaining(['direct', 'byEntity']));
  });

  it('entityChildrenProvider should fall back to static children when dynamic fetch fails', async () => {
    vi.spyOn(luigiNodesService, 'retrieveEntityChildren').mockRejectedValue(
      new Error('boom'),
    );

    const directChild: LuigiNode = {
      pathSegment: 'direct',
    } as any;
    const entityNode: LuigiNode = {
      context: {} as NodeContext,
      defineEntity: { id: 'typeA', dynamicFetchId: 'typeA', contextKey: 'id' },
    } as any;

    const childrenByEntity = { typeA: [{ pathSegment: 'byEntity' } as any] };

    const list = await service.entityChildrenProvider(
      entityNode,
      { id: '1' },
      childrenByEntity as any,
      [directChild],
      'typeA',
    );

    const segs = list.map((n) => n.pathSegment);
    // dynamic failed, so only static roots should appear
    expect(segs).toEqual(expect.arrayContaining(['direct', 'byEntity']));
  });

  it('entityChildrenProvider should update view groups after dynamic fetch', async () => {
    vi.spyOn(luigiNodesService, 'retrieveEntityChildren').mockResolvedValue([
      {
        viewGroup: 'alpha',
        _preloadUrl: '/alpha',
      } as any,
    ]);
    vi.spyOn(
      localConfigurationService,
      'replaceServerNodesWithLocalOnes',
    ).mockResolvedValue([
      {
        viewGroup: 'alpha',
        _preloadUrl: '/alpha',
      } as any,
    ]);
    const navigationConfig = {
      viewGroupSettings: { existing: { preloadUrl: '/old' } },
    };
    (
      luigiCoreService.getConfigValue as MockedFunction<
        typeof luigiCoreService.getConfigValue
      >
    ).mockReturnValue(navigationConfig);

    const entityNode: LuigiNode = {
      context: {} as NodeContext,
      defineEntity: { id: 'typeA', dynamicFetchId: 'typeA', contextKey: 'id' },
    } as any;

    await service.entityChildrenProvider(
      entityNode,
      { id: '1' },
      {},
      [],
      'typeA',
    );

    expect(navigationConfig.viewGroupSettings).toEqual({
      existing: { preloadUrl: '/old' },
      alpha: { preloadUrl: '/alpha', requiredIFramePermissions: undefined },
    });
  });

  it('entityChildrenProvider should skip updating view groups without navigation config', async () => {
    vi.spyOn(luigiNodesService, 'retrieveEntityChildren').mockResolvedValue([
      {
        viewGroup: 'alpha',
        _preloadUrl: '/alpha',
      } as any,
    ]);
    vi.spyOn(
      localConfigurationService,
      'replaceServerNodesWithLocalOnes',
    ).mockResolvedValue([
      {
        viewGroup: 'alpha',
        _preloadUrl: '/alpha',
      } as any,
    ]);
    const getConfigValueSpy = luigiCoreService.getConfigValue as MockedFunction<
      typeof luigiCoreService.getConfigValue
    >;
    getConfigValueSpy.mockReturnValue(undefined);

    const entityNode: LuigiNode = {
      context: {} as NodeContext,
      defineEntity: { id: 'typeA', dynamicFetchId: 'typeA', contextKey: 'id' },
    } as any;

    await service.entityChildrenProvider(
      entityNode,
      { id: '1' },
      {},
      [],
      'typeA',
    );

    expect(getConfigValueSpy).toHaveBeenCalledWith('navigation');
  });
});
