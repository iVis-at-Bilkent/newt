/*
 *
 * Common utilities for sample application. Includes functions and variables.
 * You can directly utilize this object also you can use this object to set a variable in a file and access it in another file.
 */
var jquery = ($ = require("jquery"));
var chroma = require("chroma-js");
var chise = require("chise");
var tutorial = require("./tutorial");
var FileSaver = require("file-saver");

var appUtilities = {};

// Get the whole scratchpad reserved for newt (on an element or core) or get a single property of it
appUtilities.getScratch = function (cyOrEle, name) {
  if (cyOrEle.scratch("_newt") === undefined) {
    cyOrEle.scratch("_newt", {});
  }

  var scratch = cyOrEle.scratch("_newt");
  var retVal = name === undefined ? scratch : scratch[name];
  return retVal;
};

appUtilities.localDbSettings = {
  epnMatchingPercentage: 100,
  processIncomingContribution: 33,
  processOutgoingContribution: 33,
  processAgentContribution: 33,
  overallProcessPercentage: 100,
  complexMatchPercentage: 100,
  simpleChemicalCloningThreshold: 3,
  allowSimpleChemicalCloning: false,
};

appUtilities.mapTypesToViewableText = {
  PD: "PD",
  AF: "AF",
  SIF: "SIF",
  SBML: "SBML",
  HybridPDAF: "PD-AF",
  HybridAny: "PD+AF+SIF+SBML",
};
// Set a single property on scratchpad of an element or the core
appUtilities.setScratch = function (cyOrEle, name, val) {
  this.getScratch(cyOrEle)[name] = val;
};

// id for the next network to be created, starts by 0
// a unique div selector is to be created using this id
appUtilities.nextNetworkId = 0;

// Configuration flag for whether the operations should be undoable.
// It is to be checked and passed to extensions/libraries where applicable.
appUtilities.undoable = true;

// A stack to order network ids. The top of stack represents the active network while
// the one closest to the top is represents the previous active network.
appUtilities.networkIdsStack = [];

// map of unique network id to related chise.js instance
appUtilities.networkIdToChiseInstance = {};

appUtilities.adjustUIComponents = function (_cy) {
  // if _cy param is not set use the active cy instance
  var cy = _cy || appUtilities.getActiveCy();

  // adjust UI components in inspector map tab
  appUtilities.colorSchemeInspectorView.render();
  appUtilities.mapTabGeneralPanel.render();
  appUtilities.mapTabLocalDBSettings.render();
  appUtilities.mapTabLabelPanel.render();
  appUtilities.mapTabRearrangementPanel.render();
  appUtilities.experimentTabPanel.render();
  appUtilities.simulationTabPanel.render();
  // needing an appUndoActions instance here is something unexpected
  // but since appUndoActions.refreshColorSchemeMenu is used below in an unfortunate way we need an instance of it
  // that uses the active cy instance
  var appUndoActionsFactory = require("./app-undo-actions-factory");
  var appUndoActions = appUndoActionsFactory(appUtilities.getActiveCy());

  // get current general properties for cy
  var generalProperties = appUtilities.getScratch(
    cy,
    "currentGeneralProperties"
  );
  // refresh color schema menu
  appUndoActions.refreshColorSchemeMenu({
    value: generalProperties.mapColorScheme,
    self: appUtilities.colorSchemeInspectorView,
    scheme_type: generalProperties.mapColorSchemeStyle,
  });

  // set the file content by the current file name for cy
  var fileName = appUtilities.getScratch(cy, "currentFileName");
  appUtilities.setFileContent(fileName);

  // reset the status of undo redo buttons
  appUtilities.refreshUndoRedoButtonsStatus(cy);

  // adjust UI components related to mode properties

  // access the mode properties of cy
  var modeProperties = appUtilities.getScratch(cy, "modeProperties");
  // html values to select
  var nodeVal = modeProperties.selectedNodeType.replace(/ /gi, "-"); // Html values includes '-' instead of ' '
  var edgeVal = modeProperties.selectedEdgeType.replace(/ /gi, "-"); // Html values includes '-' instead of ' '

  var mode = modeProperties.mode;
  var sustainMode = modeProperties.sustainMode;
  var nodeLang = modeProperties.selectedNodeLanguage;
  var edgeLang = modeProperties.selectedEdgeLanguage;

  $(".node-palette img").removeClass("selected-mode");
  $(".edge-palette img").removeClass("selected-mode");

  // Get images for node/edge palettes
  var nodeImg = $(
    '.node-palette img[value="' + nodeVal + '"][language="' + nodeLang + '"]'
  );
  var edgeImg = $(
    '.edge-palette img[value="' + edgeVal + '"][language="' + edgeLang + '"]'
  );

  // also set the icons in toolbar accordingly
  $("#add-node-mode-icon").attr("src", nodeImg.attr("src"));
  $("#add-node-mode-icon").attr(
    "title",
    "Create a new " + nodeImg.attr("title")
  );
  $("#add-edge-mode-icon").attr("src", edgeImg.attr("src"));
  $("#add-edge-mode-icon").attr(
    "title",
    "Create a new " + edgeImg.attr("title")
  );

  // unactivate all UI components
  $("#select-mode-icon").parent().removeClass("selected-mode");
  $("#add-edge-mode-icon").parent().removeClass("selected-mode");
  $("#add-node-mode-icon").parent().removeClass("selected-mode");
  $("#add-edge-mode-icon").parent().removeClass("selected-mode-sustainable");
  $("#add-node-mode-icon").parent().removeClass("selected-mode-sustainable");
  $("#marquee-zoom-mode-icon").parent().removeClass("selected-mode");
  $("#lasso-mode-icon").parent().removeClass("selected-mode");
  $(".node-palette img").addClass("inactive-palette-element");
  $(".edge-palette img").addClass("inactive-palette-element");
  $(".selected-mode-sustainable").removeClass("selected-mode-sustainable");

  // Node/edge palettes should be initialized according to default nodeVal and edgeVal
  nodeImg.addClass("selected-mode");
  edgeImg.addClass("selected-mode");

  var modeHandler = require("./app-mode-handler");

  // adjust UI components according to the params
  if (mode === "selection-mode") {
    $("#select-mode-icon").parent().addClass("selected-mode");

    modeHandler.autoEnableMenuItems(true);
  } else if (mode === "add-node-mode") {
    $("#add-node-mode-icon").parent().addClass("selected-mode");
    $(".node-palette img").removeClass("inactive-palette-element");

    modeHandler.autoEnableMenuItems(false);

    if (sustainMode) {
      $("#add-node-mode-icon").parent().addClass("selected-mode-sustainable");
      $(".node-palette .selected-mode").addClass("selected-mode-sustainable");
    }
  } else if (mode === "add-edge-mode") {
    $("#add-edge-mode-icon").parent().addClass("selected-mode");
    $(".edge-palette img").removeClass("inactive-palette-element");

    modeHandler.autoEnableMenuItems(false);

    if (sustainMode) {
      $("#add-edge-mode-icon").parent().addClass("selected-mode-sustainable");
      $(".edge-palette .selected-mode").addClass("selected-mode-sustainable");
    }
  } else if (mode === "marquee-zoom-mode") {
    $("#marquee-zoom-mode-icon").parent().addClass("selected-mode");
  } else if (mode === "lasso-mode") {
    $("#lasso-mode-icon").parent().addClass("selected-mode");
  }

  // adjust status of grid guide related icons in toolbar

  // get the current status of related variables for cy
  var toggleEnableGuidelineAndSnap = appUtilities.getScratch(
    cy,
    "toggleEnableGuidelineAndSnap"
  );
  var toggleShowGridEnableSnap = appUtilities.getScratch(
    cy,
    "toggleShowGridEnableSnap"
  );

  // adjust toggle-guidelines-snapping-icon icons accordingly
  if (toggleEnableGuidelineAndSnap) {
    $("#toggle-guidelines-snapping-icon").addClass("toggle-mode-sustainable");
  } else {
    $("#toggle-guidelines-snapping-icon").removeClass(
      "toggle-mode-sustainable"
    );
  }

  // adjust oggle-grid-snapping-icon accordingly
  if (toggleShowGridEnableSnap) {
    $("#toggle-grid-snapping-icon").addClass("toggle-mode-sustainable");
  } else {
    $("#toggle-grid-snapping-icon").removeClass("toggle-mode-sustainable");
  }
};

// get id of the div panel for the given network id
appUtilities.getNetworkPanelId = function (networkId) {
  return "sbgn-network-container-" + networkId;
};

// get id of the tab for the the given network id
appUtilities.getNetworkTabId = function (networkId) {
  return "sbgn-network-tab-" + networkId;
};

appUtilities.getMapTypeDivId = function (networkId) {
  return "map-type-tab-" + networkId;
};

// get network id by given network key (would be tab or panel id or selector or even the network id itself)
// that is basically the remaining part of the string after the last occurance of '-'
appUtilities.getNetworkId = function (networkKey) {
  // if the networkKey is a number it must already be the network id, so no need to process
  if (typeof networkKey === "number") {
    return networkKey;
  }

  // get the last index of '-'
  var index = networkKey.lastIndexOf("-");

  // get the remaining part of string after the last occurance of '-'
  var rem = networkKey.substring(index + 1);

  // id is the integer representation of the remaining string
  var id = parseInt(rem);

  // return the obtained id
  return id;
};

// get selector of the div panel for the given network id
// it is basically '#' + panelId
appUtilities.getNetworkPanelSelector = function (networkId) {
  return "#" + this.getNetworkPanelId(networkId);
};

// selector of the tab for the the given network id
// it is basically '#' + tabId
appUtilities.getNetworkTabSelector = function (networkId) {
  return "#" + this.getNetworkTabId(networkId);
};

// get the default map name for a network with the given id
// basically like "Pathway #X"
appUtilities.getDefaultMapName = function (networkId) {
  return "Pathway #" + networkId;
};

// update the string that represents the tab for the given networkKey
appUtilities.updateNetworkTabDesc = function (networkKey) {
  // get network id for the given network key (would be networkId, networkTabId, networkPanelId)
  var networkId = this.getNetworkId(networkKey);

  // get the id of related network tab
  var tabId = this.getNetworkTabId(networkId);

  // get the related chise instace
  var chiseInstance = this.getChiseInstance(networkId);

  // get the related cy instance
  var cy = chiseInstance.getCy();

  // get the map name from scratch pad of cy to use as the new tab description
  var mapName = this.getScratch(cy).currentGeneralProperties.mapName;

  // if mapName is empty set it to "Pathway" #219
  if (!mapName) mapName = "Pathway";

  // update the content of 'a' element that is contained by the related tab
  var relatedTab = document.getElementById(tabId).childNodes[1];
  var relatedTabTextField = relatedTab.childNodes[2];
  relatedTabTextField.nodeValue = mapName;
};

// map given chise instance to the given network id
// if key param is a cy instance or tab/panel id/selector use the actual network id
appUtilities.putToChiseInstances = function (key, chiseInstance) {
  // if key is a cy instance go for its container id
  var networkId = typeof key === "object" ? key.container().id : key;

  // if the network id parameter is the network tab/panel id/selector get the actual network id
  networkId = this.getNetworkId(networkId);

  // Throw error if there is already an instance mapped for the networkId
  if (this.networkIdToChiseInstance[networkId]) {
    throw "A chise instance is already mapped for network id " + networkId;
  }

  // perfrom the actual mapping
  this.networkIdToChiseInstance[networkId] = chiseInstance;
};

// remove the chise instance mapped to the given key
// if key param is a cy instance or tab/panel id/selector use the actual network id
appUtilities.removeFromChiseInstances = function (key) {
  // if key is a cy instance go for its container id
  var networkId = typeof key === "object" ? key.container().id : key;

  // if the network id parameter is the network tab/panel id/selector get the actual network id
  networkId = this.getNetworkId(networkId);

  // Throw error if there is no instance mapped for the networkId
  if (!this.networkIdToChiseInstance[networkId]) {
    throw "No chise instance is mapped for network id " + networkId;
  }

  // perform the actual removal
  delete this.networkIdToChiseInstance[networkId];
};

// get the chise instance mapped to the given key
// if key param is a cy instance or tab/panel id/selector use the actual network id
appUtilities.getChiseInstance = function (key) {
  // if key is a cy instance go for its container id
  var networkId = typeof key === "object" ? key.container().id : key;

  // if the network id parameter is the network tab/panel id/selector get the actual network id
  networkId = this.getNetworkId(networkId);

  // return the chise instance mapped for the network id
  return this.networkIdToChiseInstance[networkId];
};

// If there is just one network then network tabs should not be rendered.
// This function is to adjust that.
appUtilities.adjustVisibilityOfNetworkTabs = function () {
  var tabsContainer = $("#network-tabs-list-container");

  // if there is just one tab hide tabs container else show it
  if (this.networkIdsStack.length === 1) {
    tabsContainer.hide();
  } else {
    tabsContainer.show();
  }
};

// returns the display name of map types to align with issue #715.
// see https://github.com/iVis-at-Bilkent/newt/issues/715
appUtilities.getTabLabelName = function (mapName) {
  if (mapName == "HybridAny") return "ALL";
  return appUtilities.mapTypesToViewableText[mapName];
};

// creates a new network and returns the new chise.js instance that is created for this network
appUtilities.createNewNetwork = function (networkName, networkDescription) {
  // id of the div panel associated with the new network
  var networkPanelId = appUtilities.getNetworkPanelId(
    appUtilities.nextNetworkId
  );

  // id of the tab for the new network
  var networkTabId = appUtilities.getNetworkTabId(appUtilities.nextNetworkId);

  // id of the div of the map type discriptor
  var mapTypeDivId = appUtilities.getMapTypeDivId(appUtilities.nextNetworkId);

  var mapName;
  if (networkName) mapName = networkName;
  else mapName = appUtilities.getDefaultMapName(appUtilities.nextNetworkId);

  // create physical html components for the new network
  // use map name as the tab description
  appUtilities.createPhysicalNetworkComponents(
    networkPanelId,
    networkTabId,
    mapName
  );

  // generate network panel selector from the network panel id
  var networkPanelSelector = appUtilities.getNetworkPanelSelector(
    appUtilities.nextNetworkId
  );

  // initialize current properties for the new instance by copying the default properties
  var currentLayoutProperties = jquery.extend(
    true,
    {},
    appUtilities.defaultLayoutProperties
  );
  var currentGridProperties = jquery.extend(
    true,
    {},
    appUtilities.defaultGridProperties
  );
  var currentGeneralProperties = jquery.extend(
    true,
    {},
    appUtilities.defaultGeneralProperties
  );
  // update the map name with the default map name specific for network id
  currentGeneralProperties.mapName = mapName;
  if (networkDescription)
    currentGeneralProperties.mapDescription = networkDescription;

  if (appUtilities.hasUserProfile()) {
    var userProfile = appUtilities.getUserProfile();
    if (userProfile.generalProperties) {
      currentGeneralProperties = jquery.extend(
        true,
        {},
        currentGeneralProperties,
        userProfile.generalProperties
      );
    }
    if (userProfile.layoutProperties) {
      currentLayoutProperties = jquery.extend(
        true,
        {},
        currentLayoutProperties,
        userProfile.layoutProperties
      );
    }
  }
  // Create a new chise.js instance
  var newInst = chise({
    networkContainerSelector: networkPanelSelector,
    // whether to fit label to nodes
    fitLabelsToNodes: function () {
      var currentGeneralProperties = appUtilities.getScratch(
        newInst.getCy(),
        "currentGeneralProperties"
      );
      return currentGeneralProperties.fitLabelsToNodes;
    },
    // whether to fit label to nodes
    fitLabelsToInfoboxes: function () {
      var currentGeneralProperties = appUtilities.getScratch(
        newInst.getCy(),
        "currentGeneralProperties"
      );
      return currentGeneralProperties.fitLabelsToInfoboxes;
    },
    // dynamic label size it may be 'small', 'regular', 'large'
    dynamicLabelSize: function () {
      var currentGeneralProperties = appUtilities.getScratch(
        newInst.getCy(),
        "currentGeneralProperties"
      );
      return currentGeneralProperties.dynamicLabelSize;
    },
    // Whether to infer nesting on load
    inferNestingOnLoad: function () {
      var currentGeneralProperties = appUtilities.getScratch(
        newInst.getCy(),
        "currentGeneralProperties"
      );
      return currentGeneralProperties.inferNestingOnLoad;
    },

    //simple cloning allow option
    simpleChemicalCloningAllow: function(){
      var currentGeneralProperties = appUtilities.getScratch(
        newInst.getCy(),
        "currentGeneralProperties"
      );
      return currentGeneralProperties.allowSimpleChemicalCloning;
    },

    //simple cloning threshold
    simpleChemicalCloningThreshold: function(){
      var currentGeneralProperties = appUtilities.getScratch(
        newInst.getCy(),
        "currentGeneralProperties"
      );
      return currentGeneralProperties.simpleChemicalCloningThreshold;
    },

    // percentage used to calculate compound paddings
    compoundPadding: currentGeneralProperties.compoundPadding,

    /* function () {
      var currentGeneralProperties = appUtilities.getScratch(newInst.getCy(), 'currentGeneralProperties');
      return currentGeneralProperties.compoundPadding;
    } */ // arrow size changed by a slider on a scale from 0.5-2
    arrowScale: function () {
      var currentGeneralProperties = appUtilities.getScratch(
        newInst.getCy(),
        "currentGeneralProperties"
      );
      return currentGeneralProperties.arrowScale;
    },
    extraCompartmentPadding: currentGeneralProperties.extraCompartmentPadding,
    extraComplexPadding: currentGeneralProperties.extraComplexPadding,
    showComplexName: currentGeneralProperties.showComplexName,
    // Whether to adjust node label font size automatically.
    // If this option return false do not adjust label sizes according to node height uses node.data('labelsize')
    // instead of doing it.
    adjustNodeLabelFontSizeAutomatically: function () {
      var currentGeneralProperties = appUtilities.getScratch(
        newInst.getCy(),
        "currentGeneralProperties"
      );
      return currentGeneralProperties.adjustNodeLabelFontSizeAutomatically;
    },
    // whether to improve flow (swap nodes)
    // Disabled for Orthogonal/OrSE: post-layout swaps move metabolites after
    // bendpoints are written, which disrupts the computed orthogonal layout
    improveFlow: function () {
      var currentLayoutProperties = appUtilities.getScratch(
        newInst.getCy(),
        "currentLayoutProperties"
      );
      return (
        currentLayoutProperties.layoutStyle !== "orthogonal" &&
        currentLayoutProperties.improveFlow
      );
    },
    undoable: appUtilities.undoable,
    undoableDrag: function () {
      return appUtilities.ctrlKeyDown !== true;
    },
    highlightColor: currentGeneralProperties.highlightColor,
    extraHighlightThickness: currentGeneralProperties.extraHighlightThickness,
  });

  // set scracth pad of the related cy instance with these properties
  appUtilities.setScratch(
    newInst.getCy(),
    "currentLayoutProperties",
    currentLayoutProperties
  );
  appUtilities.setScratch(
    newInst.getCy(),
    "currentGridProperties",
    currentGridProperties
  );
  appUtilities.setScratch(
    newInst.getCy(),
    "currentGeneralProperties",
    currentGeneralProperties
  );

  // init the current file name for the map
  appUtilities.setScratch(newInst.getCy(), "currentFileName", "new_file.nwt");

  // register cy extensions, bind cy events etc.
  var appCy = require("./app-cy");
  appCy(newInst);

  var modeHandler = require("./app-mode-handler");
  modeHandler.initModeProperties(newInst.getCy());

  // maintain networkIdToChiseInstance map
  appUtilities.putToChiseInstances(appUtilities.nextNetworkId, newInst);

  if (window.annotationLayers && window.networkIdToAnnotationLayersData && appUtilities.networkIdsStack.length > 0) {
    var currentActiveNetworkId = appUtilities.networkIdsStack[appUtilities.networkIdsStack.length - 1];
    var currentAnnotationData = window.annotationLayers.getAnnotationLayersData();
    window.networkIdToAnnotationLayersData[currentActiveNetworkId] = currentAnnotationData;
  }

  // push network id to the top of network ids stack
  this.networkIdsStack.push(appUtilities.nextNetworkId);

  // if this is the first network to be created set it as active network here
  // otherwise it will be activated (by listening html events) when the new tab is choosen
  if (appUtilities.nextNetworkId === 0) {
    appUtilities.setActiveNetwork(appUtilities.nextNetworkId);
  }

  // physically open the new tab
  appUtilities.chooseNetworkTab(appUtilities.nextNetworkId);

  // activate palette tab
  if (!$("#inspector-palette-tab").hasClass("active")) {
    $("#inspector-palette-tab a").tab("show");
    $("#inspector-style-tab a").blur();
  }

  // increment new network id
  appUtilities.nextNetworkId++;

  // adjust the visibility of network tabs
  appUtilities.adjustVisibilityOfNetworkTabs();

  // update the map type descriptor
  var mapType = appUtilities.getActiveChiseInstance().getMapType();
  $("#" + mapTypeDivId).text(appUtilities.getTabLabelName(mapType));

  // Initialize empty annotation layers state for this network
  if (window.networkIdToAnnotationLayersData) {
    var currentNetworkId = appUtilities.nextNetworkId - 1; // Use the actual network ID that was just created
    window.networkIdToAnnotationLayersData[currentNetworkId] = undefined;
  }

  if (window.annotationLayers) {
    window.annotationLayers.resetAnnotationLayers();
    window.annotationLayers.reinitForNewNetwork();
  }

  return newInst;
};

// close the active network
appUtilities.closeActiveNetwork = function () {
  // active network id is the one that is at the top of the stack
  // pop and get it
  var activeNetworkId = this.networkIdsStack.pop();

  // remove the chise instance mapped to the actual network id from the chise instances map
  this.removeFromChiseInstances(activeNetworkId);

  // remove physical html components for networkId
  this.removePhysicalNetworkComponents(activeNetworkId);

  // If there is no other network after closing the active one create a new network
  // otherwise just select the tab for the new active network
  if (this.networkIdsStack.length === 0) {
    // create a new network
    this.createNewNetwork();
  } else {
    // get the new active network id from the top of the stack
    var newActiveNetworkId =
      this.networkIdsStack[this.networkIdsStack.length - 1];

    // We need this flag to prevent resetting the new active network's annotation layers
    // We also set it to false so normal tab switching works without resetting the annotation layers
    window.supressLoadAnnotationLayers = true;
    this.chooseNetworkTab(newActiveNetworkId);
    window.supressLoadAnnotationLayers = false;
  }

  // adjust the visibility of network tabs
  this.adjustVisibilityOfNetworkTabs();
};

// removes physical html components for the network that is represented by given networkKey
appUtilities.removePhysicalNetworkComponents = function (networkKey) {
  // use the actual network id (network key may not be equal to it)
  var networkId = appUtilities.getNetworkId(networkKey);

  // get the selector of network panel
  var panelSelector = appUtilities.getNetworkPanelSelector(networkId);

  // get the selector of tab
  var tabSelector = appUtilities.getNetworkTabSelector(networkId);

  // remove the html components corresponding to the selectors
  $(panelSelector).remove();
  $(tabSelector).remove();
};

appUtilities.dropHandler = function (ev) {
  // Prevent default behavior (Prevent file from being opened)
  ev.preventDefault();

  if (ev.originalEvent.dataTransfer.items) {
    // Use DataTransferItemList interface to access the file(s)
    for (var i = 0; i < ev.originalEvent.dataTransfer.items.length; i++) {
      // If dropped items aren't files, reject them
      if (ev.originalEvent.dataTransfer.items[i].kind === "file") {
        var file = ev.originalEvent.dataTransfer.items[i].getAsFile();
        $("#file-input").trigger("change", [file]);
      }
    }
  } else {
    // Use DataTransfer interface to access the file(s)
    for (var i = 0; i < ev.originalEvent.dataTransfer.files.length; i++) {
      $("#file-input").trigger("change", [file]);
    }
  }

  // Pass event to removeDragData for cleanup
  removeDragData(ev);
};
appUtilities.dragOverHandler = function (ev) {
  // Prevent default behavior (Prevent file from being opened)
  ev.preventDefault();
};

function removeDragData(ev) {
  if (ev.originalEvent.dataTransfer.items) {
    // Use DataTransferItemList interface to remove the drag data
    ev.originalEvent.dataTransfer.items.clear();
  } else {
    // Use DataTransfer interface to remove the drag data
    ev.originalEvent.dataTransfer.clearData();
  }
}

appUtilities.createPhysicalNetworkComponents = function (
  panelId,
  tabId,
  tabDesc
) {
  // the component that includes the tab panels
  var panelsParent = $("#network-panels-container");

  var newPanelStr =
    '<div id="' + panelId + '" class="tab-pane fade network-panel"></div>';

  // create new panel inside the panels parent
  panelsParent.append(newPanelStr);

  $("#" + panelId).on("drop", function (event) {
    appUtilities.dropHandler(event);
    $("#network-panels-container").removeClass("drag-and-drop-file");
  });
  $("#" + panelId).on("dragover", function (event) {
    appUtilities.dragOverHandler(event);
    $("#network-panels-container").addClass("drag-and-drop-file");
  });
  $("#" + panelId).on("dragleave", function (event) {
    $("#network-panels-container").removeClass("drag-and-drop-file");
  });

  // the container that lists the network tabs
  var tabsList = $("#network-tabs-list");

  var newTabStr =
    '<li id="' +
    tabId +
    '" class="chise-network-tab">\n\
                  <a data-toggle="tab" href="#' +
    panelId +
    '">\n\
                  <button class="close closeTab ' +
    tabId +
    'closeTab" type="button" >&times</button>' +
    tabDesc +
    '\n\
                  <div id="map-type-tab-' +
    tabId.substring(17) +
    '" class="map-tab-type"></div></a></li>';

  $("ul").on("click", "button." + tabId + "closeTab", function () {
    var networkId = tabId.substring(17);
    appUtilities.setActiveNetwork(networkId);
    appUtilities.closeActiveNetwork();
  });

  $("ul").on("mousedown", "#" + tabId, function (e) {
    if (e.which == 2) {
      var networkId = tabId.substring(17);
      appUtilities.setActiveNetwork(networkId);
      appUtilities.closeActiveNetwork();
    }
  });
  // create new tab inside the list of network tabs
  tabsList.append(newTabStr);
};

// basically get the active chise instance
appUtilities.getActiveChiseInstance = function () {
  // get the networkId of the active network that is at the top of networkIdsStack
  var activeNetworkId = this.networkIdsStack[this.networkIdsStack.length - 1];

  // return the chise instance mapped for active network id that is the active networks itself
  return this.getChiseInstance(activeNetworkId);
};

// sets the active network through the network key to be activated
appUtilities.setActiveNetwork = function (networkKey) {
  // get chise instance for network key
  var chiseInstance = this.getChiseInstance(networkKey);

  // use the actual network id (network key would not be the actual network id)
  var networkId = this.getNetworkId(networkKey);

  // get old index of the network
  var oldIndex = this.networkIdsStack.indexOf(networkId);

  // if there is no existing network with this id throw an error
  if (oldIndex === -1) {
    throw "Network with id " + networkId + " cannot be found";
  }

  // remove the network from the old index
  this.networkIdsStack.splice(oldIndex, 1);

  // add the new network to the top of the stack
  this.networkIdsStack.push(networkId);

  // adjust UI components for †he activated network
  this.adjustUIComponents();
};

// chooses a network tab programatically
appUtilities.chooseNetworkTab = function (networkKey) {
  // in case of network key is not the network id
  var networkId = this.getNetworkId(networkKey);

  // get id of physical html tab for the ntework id
  var networkTabId = this.getNetworkTabId(networkId);

  // if network tab is not activated activate it
  if (!$("#" + networkTabId).hasClass("active")) {
    $("#" + networkTabId + " a").tab("show");
  }
};

// returns the sbgnviz.js instance associated with the currently active netwrok
appUtilities.getActiveSbgnvizInstance = function () {
  var chiseInstance = this.getActiveChiseInstance();

  return chiseInstance ? chiseInstance.getSbgnvizInstance() : false;
};

// returns the cy instance associated with the currently active network
appUtilities.getActiveCy = function () {
  var chiseInstance = this.getActiveChiseInstance();

  return chiseInstance ? chiseInstance.getCy() : false;
};

// returns active network panel
appUtilities.getActiveNetworkPanel = function () {
  var activeCy = this.getActiveCy();

  return activeCy ? activeCy.container() : false;
};

appUtilities.defaultLayoutProperties = {
  layoutStyle: "force-directed",
  name: "fcose",
  quality: "default",
  samplingType: true,
  sampleSize: 25,
  nodeSeparation: 75,
  piTol: 0.0000001,
  nodeDimensionsIncludeLabels: false,
  nodeRepulsion: 2000,
  idealEdgeLength: 30,
  edgeElasticity: 0.45,
  nestingFactor: 0.1,
  gravity: 0.25,
  numIter: 2500,
  fit: true,
  padding: 20,
  animationEasing: "cubic-bezier(0.17,0.72,0.41,0.98)",
  animate: "end",
  animationDuration: 2000,
  randomize: false,
  incremental: true,
  tile: true,
  tilingPaddingVertical: 12,
  tilingPaddingHorizontal: 12,
  gravityRangeCompound: 1.5,
  gravityCompound: 1.0,
  gravityRange: 3.8,
  initialEnergyOnIncremental: 0.3,
  improveFlow: true,
  packComponents: true,
  parentSideAdhesion: 5,
  orse : {
    nodeRepulsion: 4500,
    idealEdgeLength: 50,
    edgeElasticity: 0.45,
    maxIterations: 100,
    initialCoolingFactor: 0.3,
    orthogonalizationInterval: 10,
    orthogonalityThresholdDeg: 10,
    thresholdIncrementDeg: 5,
    edgeSeparation: 8,
    quasiOrthogonal: false,
    compaction: true,
  },
  boundaryNodeConstraint: function (node) {
    var boundaryParentId = node.data('boundaryParentId');
    if (boundaryParentId && boundaryParentId.length > 0) {
      return node.cy().getElementById(boundaryParentId);
    }
    return undefined;
  }
};

appUtilities.defaultGridProperties = {
  showGrid: false,
  snapToGridOnRelease: false,
  snapToGridDuringDrag: false,
  snapToAlignmentLocationOnRelease: false,
  snapToAlignmentLocationDuringDrag: false,
  gridSize: 20,
  gridColor: "#c8c8c8",
  autoResizeNodes: false,
  showGeometricGuidelines: false,
  showInitPosAlignment: false,
  showDistributionGuidelines: false,
  lineWidth: 0.75,
  guidelineTolerance: 3.0,
  guidelineColor: "#0B9BCD",
  horizontalGuidelineColor: "#0B9BCD",
  verticalGuidelineColor: "#0B9BCD",
  initPosAlignmentColor: "#0000ff",
  geometricAlignmentRange: 300,
  distributionAlignmentRange: 200,
  minDistributionAlignmentRange: 15,
  initPosAlignmentLine: [0, 0],
  lineDash: [3, 5],
  horizontalDistLine: [0, 0],
  verticalDistLine: [0, 0],
};

appUtilities.defaultGeneralProperties = {
  compoundPadding: 0, // intial compound padding for all compound nodes
  extraCompartmentPadding: 14, // extra padding for compound nodes except for complexes
  extraComplexPadding: 10, //extra padding for complex compound nodes, refer to sbgnviz elementUtilities.getComplexPadding() function to see details
  arrowScale: 1.25,
  showComplexName: true,
  dynamicLabelSize: "regular",
  inferNestingOnLoad: false,
  fitLabelsToNodes: false,
  fitLabelsToInfoboxes: false,
  recalculateLayoutOnComplexityManagement: true,
  rearrangeOnComplexityManagement: true,
  keepBendPointPositionsFixed: false,
  animateOnDrawingChanges: true,
  adjustNodeLabelFontSizeAutomatically: false,
  autoRemoveBends: true,
  epnMatchingPercentage: 100,
  processIncomingContribution: 33,
  processOutgoingContribution: 33,
  processAgentContribution: 33,
  overallProcessPercentage: 100,
  complexMatchPercentage: 100,
  allowSimpleChemicalCloning: false,
  simpleChemicalCloningThreshold: 3,
  enablePorts: true,
  enableEntityStateSynchronization: true,
  enableSIFTopologyGrouping: false,
  rememberDirectoryToPersist: false,
  storeUserProfile: false,
  boundarySnapThreshold: 20,
  calculateBoundaryPadding: false,
  allowCompoundNodeResize: true,
  mapColorScheme: "black_white",
  mapColorSchemeStyle: "solid",
  mapType: function () {
    return appUtilities.getActiveChiseInstance().getMapType() || "Unknown";
  },
  mapName: "",
  mapDescription: "",
  experimentDescription: "",
  highlightColor: "#0B9BCD", //the color code used when initializing viewUtilities in app-cy.js
  extraHighlightThickness: 2,
};

appUtilities.defaultSimulationProperties = {
  startTime: 0,
  stopTime: 10,
  stepCount: 50
}

appUtilities.setFileContent = function (fileName) {
  var span = document.getElementById("file-name");
  var displayedSpan = document.getElementById("displayed-file-name");
  while (span.firstChild) {
    span.removeChild(span.firstChild);
  }
  while (displayedSpan.firstChild) {
    displayedSpan.removeChild(displayedSpan.firstChild);
  }
  span.appendChild(document.createTextNode(fileName));
  if (fileName.length <= 40) {
    displayedSpan.appendChild(document.createTextNode(fileName));
  } else {
    displayedSpan.appendChild(
      document.createTextNode(
        fileName.substring(0, 34) +
          "..." +
          fileName.substring(fileName.lastIndexOf(".") + 1, fileName.length)
      )
    );
  }

  displayedSpan.style.display = "block";
  span.style.display = "none";
};

appUtilities.triggerLayout = function (_cy, randomize, fit = undefined,static=false) {
  // use parametrized cy if exists. Otherwise use the recently active cy
  var cy = _cy || this.getActiveCy();

  // access the current general properties of cy
  var currentGeneralProperties = this.getScratch(
    cy,
    "currentGeneralProperties"
  );

  // access the current layout properties of cy
  var currentLayoutProperties = this.getScratch(cy, "currentLayoutProperties");

  // If 'animate-on-drawing-changes' is true then animate option must be true instead of false
  var preferences = {
    animate:
      cy.nodes().length > 3000 || cy.edges().length > 3000
        ? false
        : currentGeneralProperties.animateOnDrawingChanges,
  };

  // if randomize parameter is defined set it as a preference
  // 'fit' preference must be the same of 'randomize' parameter
  // in that case
  if (randomize !== undefined) {
    preferences.randomize = randomize;
    preferences.fit = true;
    // preferences.fit = fit === undefined ? randomize : fit;
  }

  if(static){
    preferences.quality = (cy.nodes().length > 3000 || cy.edges().length > 3000) ? "draft" : "default";
    preferences.animate = (cy.nodes().length > 3000 || cy.edges().length > 3000) ? false : currentGeneralProperties.animateOnDrawingChanges;
    preferences.randomize = true;
  }
  // access chise instance related to cy
  var chiseInstance = appUtilities.getChiseInstance(cy);
  // layout must not be undoable
  this.layoutPropertiesView.applyLayout(preferences, true, chiseInstance);
};

appUtilities.waitForCyReady = function (cy) {
  return new Promise((resolve) => {
    const check = () => {
      cy.resize(); // updates cy.width()/height() from DOM
      if (cy.width() > 0 && cy.height() > 0) return resolve();
      requestAnimationFrame(check);
    };
    check();
  });
};
appUtilities.getExpandCollapseOptions = function (_cy) {
  var self = this;

  return {
    fisheye: function () {
      // use parametrized cy if exists. Otherwise use the recently active cy
      var cy = _cy || self.getActiveCy();

      return self.getScratch(cy, "currentGeneralProperties")
        .rearrangeOnComplexityManagement;
    },
    animate: function () {
      // use parametrized cy if exists. Otherwise use the recently active cy
      var cy = _cy || self.getActiveCy();

      return self.getScratch(cy, "currentGeneralProperties")
        .animateOnDrawingChanges;
    },
    layoutBy: function () {
      // use parametrized cy if exists. Otherwise use the recently active cy
      var cy = _cy || self.getActiveCy();

      if (
        !self.getScratch(cy, "currentGeneralProperties")
          .recalculateLayoutOnComplexityManagement
      ) {
        //        cy.trigger('fit-units-after-expandcollapse');
        return;
      }
      self.triggerLayout(cy, false);
      //      cy.trigger('fit-units-after-expandcollapse');
    },
    expandCollapseCueSize: 12,
    expandCollapseCuePosition: function (node) {
      // use parametrized cy if exists. Otherwise use the recently active cy
      var cy = _cy || self.getActiveCy();

      var offset = 1,
        rectSize = 12; // this is the expandCollapseCueSize;
      var size = cy.zoom() < 1 ? rectSize / (2 * cy.zoom()) : rectSize / 2;
      var x =
        node.position("x") -
        node.width() / 2 -
        parseFloat(node.css("padding-left")) +
        parseFloat(node.css("border-width")) +
        size +
        offset;
      if (node.data("class") == "compartment") {
        var y =
          node.position("y") -
          node.outerHeight() / 2 +
          Math.min(15, node.outerHeight() * 0.05) +
          parseFloat(node.css("border-width")) +
          size;
      } else {
        var y =
          node.position("y") -
          node.height() / 2 -
          parseFloat(node.css("padding-top")) +
          parseFloat(node.css("border-width")) +
          size +
          offset;
      }

      return { x: x, y: y };
    },
  };
};

appUtilities.dynamicResize = function () {
  // get window inner width and inner height that includes scrollbars when they are rendered
  // using $(window).width() would be problematic when scrolls are visible
  // please see: https://stackoverflow.com/questions/19582862/get-browser-window-width-including-scrollbar
  // and https://developer.mozilla.org/en-US/docs/Web/API/Window/innerWidth
  var windowWidth = window.innerWidth;
  var windowHeight = window.innerHeight;

  var canvasWidth = 1000;
  var canvasHeight = 680;

  if (windowWidth > canvasWidth) {
    //This is the margin on left and right of the main content when the page is
    //displayed
    var mainContentMargin = 10;
    $("#network-panels-container").width(windowWidth * 0.8 - mainContentMargin);
    $("#sbgn-inspector").width(windowWidth * 0.2 - mainContentMargin);
    var w = $("#sbgn-inspector-and-canvas").width();
    $(".nav-menu").width(w);
    $(".navbar").width(w);
    //    $("#sbgn-info-content").width(windowWidth * 0.85);
    $("#sbgn-toolbar").width(w);
    $("#network-tabs-list-container").width(w);
  }

  if (windowHeight > canvasHeight) {
    $("#network-panels-container").height(windowHeight * 0.85);
    $("#sbgn-inspector").height(windowHeight * 0.85);
  }

  // trigger an event to notify that newt components are dynamically resized
  $(document).trigger("newtAfterDynamicResize");
};
/*
appUtilities.nodeQtipFunction = function (node) {
  if (node.renderedStyle("label") == node.data("label") && node.data("statesandinfos").length == 0 && node.data("class") != "complex") {
    return;
  }

  var qtipContent = chise.getQtipContent(node);

  if (!qtipContent) {
    return;
  }

  node.qtip({
    content: function () {
      return qtipContent;
    },
    show: {
      ready: true
    },
    position: {
      my: 'top center',
      at: 'bottom center',
      adjust: {
        cyViewport: true
      }
    },
    style: {
      classes: 'qtip-bootstrap',
      tip: {
        width: 16,
        height: 8
      }
    }
  });
};
*/
appUtilities.refreshUndoRedoButtonsStatus = function (_cy) {
  // use _cy param if it is set else use the recently active cy instance
  var cy = _cy || appUtilities.getActiveCy();

  // get undo redo extension instance for cy
  var ur = cy.undoRedo();

  // refresh status of undo button accordingly
  if (ur.isUndoStackEmpty()) {
    $("#undo-last-action").parent("li").addClass("disabled");
  } else {
    $("#undo-last-action").parent("li").removeClass("disabled");
  }

  // refresh status of redo button accordingly
  if (ur.isRedoStackEmpty()) {
    $("#redo-last-action").parent("li").addClass("disabled");
  } else {
    $("#redo-last-action").parent("li").removeClass("disabled");
  }
};

appUtilities.resetUndoRedoButtons = function () {
  $("#undo-last-action").parent("li").addClass("disabled");
  $("#redo-last-action").parent("li").addClass("disabled");
};

// Enable drag and drop mode
appUtilities.enableDragAndDropMode = function (_cy) {
  // use _cy param if it is set else use the recently active cy instance
  var cy = _cy || appUtilities.getActiveCy();

  appUtilities.setScratch(cy, "dragAndDropModeEnabled", true);

  $(cy.container()).find("canvas").addClass("select-target-cursor");

  cy.autolock(true);
  cy.autounselectify(true);
  cy.boxSelectionEnabled(false);
};

// Disable drag and drop mode
appUtilities.disableDragAndDropMode = function (_cy) {
  // use _cy param if it is set else use the recently active cy instance
  var cy = _cy || appUtilities.getActiveCy();

  appUtilities.setScratch(cy, "dragAndDropModeEnabled", null);
  appUtilities.setScratch(cy, "nodesToDragAndDrop", null);

  $(cy.container()).find("canvas").removeClass("select-target-cursor");

  cy.autolock(false);
  cy.autounselectify(false);
  cy.boxSelectionEnabled(true);
};

// Show neighbors of given eles and perform incremental layout afterward if Rearrange option is checked
appUtilities.showHiddenNeighbors = function (eles, _chiseInstance) {
  // check _chiseInstance param if it is set use it else use recently active chise instance
  var chiseInstance = _chiseInstance || appUtilities.getActiveChiseInstance();

  // get the associated cy instance
  var cy = chiseInstance.getCy();

  // get current general properties for assocated cy instance
  var currentGeneralProperties = appUtilities.getScratch(
    cy,
    "currentGeneralProperties"
  );

  var extendedList = chiseInstance.elementUtilities.extendNodeList(eles);
  if (currentGeneralProperties.recalculateLayoutOnComplexityManagement) {
    //Put them near node, show and perform incremental layout
    chiseInstance.showAndPerformLayout(
      eles,
      extendedList,
      this.triggerLayout.bind(this, cy, false)
    );
  } else {
    //Just show them
    chiseInstance.showEles(extendedList);
  }
};

// Show neighbors of given eles and perform incremental layout afterward if Rearrange option is checked
appUtilities.showAll = function (_chiseInstance) {
  // check _chiseInstance param if it is set use it else use recently active chise instance
  var chiseInstance = _chiseInstance || appUtilities.getActiveChiseInstance();

  // get the associated cy instance
  var cy = chiseInstance.getCy();

  // get current general properties for cy instance
  var currentGeneralProperties = appUtilities.getScratch(
    cy,
    "currentGeneralProperties"
  );

  if (currentGeneralProperties.recalculateLayoutOnComplexityManagement) {
    //Show all and perform incremental layout
    chiseInstance.showAllAndPerformLayout(
      this.triggerLayout.bind(this, cy, false)
    );
  } else {
    //Just show them all
    chiseInstance.showAll();
  }
};

appUtilities.deleteNodesSmart = function (nodes) {
  var chiseInstance = appUtilities.getActiveChiseInstance();
  var cy = chiseInstance.getCy();
  var currentGeneralProperties = appUtilities.getScratch(
    cy,
    "currentGeneralProperties"
  );
  var currentMapType = chiseInstance.getMapType();

  // If the map type is SIF and SIF topology grouping is enabled, skip layout and only delete nodes
  if (currentGeneralProperties.recalculateLayoutOnComplexityManagement && !(currentMapType === "SIF" &&
      currentGeneralProperties.enableSIFTopologyGrouping)) {
    //Put them near node and perform incremental layout
    chiseInstance.deleteAndPerformLayout(
      nodes,
      this.triggerLayout.bind(this, cy, false)
    );
  } else {
    //Just show them
    chiseInstance.deleteNodesSmart(nodes);
  }
};

// Hides nodes and perform incremental layout afterward if Rearrange option is checked
appUtilities.hideNodesSmart = function (nodes, _chiseInstance) {
  // check _chiseInstance param if it is set use it else use recently active chise instance
  var chiseInstance = _chiseInstance || appUtilities.getActiveChiseInstance();

  var cy = chiseInstance.getCy();

  var currentGeneralProperties = appUtilities.getScratch(
    cy,
    "currentGeneralProperties"
  );

  if (currentGeneralProperties.recalculateLayoutOnComplexityManagement) {
    chiseInstance.hideAndPerformLayout(
      nodes,
      this.triggerLayout.bind(this, cy, false)
    );
  } else {
    chiseInstance.hideNodesSmart(nodes);
  }
};

// Hides nodes and perform incremental layout afterward if Rearrange option is checked
appUtilities.hideElesSimple = function (eles, _chiseInstance) {
  // check _chiseInstance param if it is set use it else use recently active chise instance
  var chiseInstance = _chiseInstance || appUtilities.getActiveChiseInstance();

  chiseInstance.hideElesSimple(eles);
};

appUtilities.colorCodeToGradientImage = colorCodeToGradientImage = {
  "#000000": "https://newteditor.org/color-scheme-images/bw2_gradient.png",
  "#80cdc1": "https://newteditor.org/color-scheme-images/gb5_gradient.png",
  "#92c5de": "https://newteditor.org/color-scheme-images/rb5_gradient.png",
  "#9ecae1": "https://newteditor.org/color-scheme-images/blue4_gradient.png",
  "#a6dba0": "https://newteditor.org/color-scheme-images/pg1_gradient.png",
  "#b2abd2": "https://newteditor.org/color-scheme-images/pb5_gradient.png",
  "#bababa": "https://newteditor.org/color-scheme-images/gr1_gradient.png",
  "#bdbdbd": "https://newteditor.org/color-scheme-images/grey4_gradient.png",
  "#c2a5cf": "https://newteditor.org/color-scheme-images/pg5_gradient.png",
  "#c6dbef": "https://newteditor.org/color-scheme-images/blue3_gradient.png",
  "#c7eae5": "https://newteditor.org/color-scheme-images/gb4_gradient.png",
  "#d1e5f0": "https://newteditor.org/color-scheme-images/rb4_gradient.png",
  "#d8daeb": "https://newteditor.org/color-scheme-images/pb4_gradient.png",
  "#d9d9d9": "https://newteditor.org/color-scheme-images/grey3_gradient.png",
  "#d9f0d3": "https://newteditor.org/color-scheme-images/pg2_gradient.png",
  "#dfc27d": "https://newteditor.org/color-scheme-images/gb1_gradient.png",
  "#e0e0e0": "https://newteditor.org/color-scheme-images/gr2_gradient.png",
  "#e7d4e8": "https://newteditor.org/color-scheme-images/pg4_gradient.png",
  "#eff3ff": "https://newteditor.org/color-scheme-images/blue2_gradient.png",
  "#f0f0f0": "https://newteditor.org/color-scheme-images/grey2_gradient.png",
  "#f4a582": "https://newteditor.org/color-scheme-images/rb1_gradient.png",
  "#f5f5f5": "https://newteditor.org/color-scheme-images/gb3_gradient.png",
  "#f6e8c3": "https://newteditor.org/color-scheme-images/gb2_gradient.png",
  "#f7f7f7": "https://newteditor.org/color-scheme-images/rb3_gradient.png",
  "#fdb863": "https://newteditor.org/color-scheme-images/pb1_gradient.png",
  "#fddbc7": "https://newteditor.org/color-scheme-images/rb2_gradient.png",
  "#fee0b6": "https://newteditor.org/color-scheme-images/pb2_gradient.png",
  "#ffffff": "https://newteditor.org/color-scheme-images/bw1_gradient.png",
  "#ffff66": "https://newteditor.org/color-scheme-images/cd1_gradient.png",
  "#ccffcc": "https://newteditor.org/color-scheme-images/cd2_gradient.png",
  "#66ff66": "https://newteditor.org/color-scheme-images/cd3_gradient.png",
  "#cc99ff": "https://newteditor.org/color-scheme-images/cd4_gradient.png",
  "#cccc00": "https://newteditor.org/color-scheme-images/cd5_gradient.png",
  "#ff6666": "https://newteditor.org/color-scheme-images/cd6_gradient.png",
  "#ccff66": "https://newteditor.org/color-scheme-images/cd7_gradient.png",
  "#cccccc": "https://newteditor.org/color-scheme-images/cd8_gradient.png",
  "#ffcccc": "https://newteditor.org/color-scheme-images/cd9_gradient.png",
  "#ccffff": "https://newteditor.org/color-scheme-images/cd10_gradient.png",
  "#ffffcc": "https://newteditor.org/color-scheme-images/cd11_gradient.png",
  "#9999ff": "https://newteditor.org/color-scheme-images/cd12_gradient.png",
  "#ffc3fa": "https://newteditor.org/color-scheme-images/cd13_gradient.png",
};

appUtilities.colorCodeTo3DImage = colorCodeTo3DImage = {
  "#000000": "https://newteditor.org/color-scheme-images/bw2_3d.png",
  "#80cdc1": "https://newteditor.org/color-scheme-images/gb5_3d.png",
  "#92c5de": "https://newteditor.org/color-scheme-images/rb5_3d.png",
  "#9ecae1": "https://newteditor.org/color-scheme-images/blue4_3d.png",
  "#a6dba0": "https://newteditor.org/color-scheme-images/pg1_3d.png",
  "#b2abd2": "https://newteditor.org/color-scheme-images/pb5_3d.png",
  "#bababa": "https://newteditor.org/color-scheme-images/gr1_3d.png",
  "#bdbdbd": "https://newteditor.org/color-scheme-images/grey4_3d.png",
  "#c2a5cf": "https://newteditor.org/color-scheme-images/pg5_3d.png",
  "#c6dbef": "https://newteditor.org/color-scheme-images/blue3_3d.png",
  "#c7eae5": "https://newteditor.org/color-scheme-images/gb4_3d.png",
  "#d1e5f0": "https://newteditor.org/color-scheme-images/rb4_3d.png",
  "#d8daeb": "https://newteditor.org/color-scheme-images/pb4_3d.png",
  "#d9d9d9": "https://newteditor.org/color-scheme-images/grey3_3d.png",
  "#d9f0d3": "https://newteditor.org/color-scheme-images/pg2_3d.png",
  "#dfc27d": "https://newteditor.org/color-scheme-images/gb1_3d.png",
  "#e0e0e0": "https://newteditor.org/color-scheme-images/gr2_3d.png",
  "#e7d4e8": "https://newteditor.org/color-scheme-images/pg4_3d.png",
  "#eff3ff": "https://newteditor.org/color-scheme-images/blue2_3d.png",
  "#f0f0f0": "https://newteditor.org/color-scheme-images/grey2_3d.png",
  "#f4a582": "https://newteditor.org/color-scheme-images/rb1_3d.png",
  "#f5f5f5": "https://newteditor.org/color-scheme-images/gb3_3d.png",
  "#f6e8c3": "https://newteditor.org/color-scheme-images/gb2_3d.png",
  "#f7f7f7": "https://newteditor.org/color-scheme-images/rb3_3d.png",
  "#fdb863": "https://newteditor.org/color-scheme-images/pb1_3d.png",
  "#fddbc7": "https://newteditor.org/color-scheme-images/rb2_3d.png",
  "#fee0b6": "https://newteditor.org/color-scheme-images/pb2_3d.png",
  "#ffffff": "https://newteditor.org/color-scheme-images/bw1_3d.png",
  "#ffff66": "https://newteditor.org/color-scheme-images/cd1_3d.png",
  "#ccffcc": "https://newteditor.org/color-scheme-images/cd2_3d.png",
  "#66ff66": "https://newteditor.org/color-scheme-images/cd3_3d.png",
  "#cc99ff": "https://newteditor.org/color-scheme-images/cd4_3d.png",
  "#cccc00": "https://newteditor.org/color-scheme-images/cd5_3d.png",
  "#ff6666": "https://newteditor.org/color-scheme-images/cd6_3d.png",
  "#ccff66": "https://newteditor.org/color-scheme-images/cd7_3d.png",
  "#cccccc": "https://newteditor.org/color-scheme-images/cd8_3d.png",
  "#ffcccc": "https://newteditor.org/color-scheme-images/cd9_3d.png",
  "#ccffff": "https://newteditor.org/color-scheme-images/cd10_3d.png",
  "#ffffcc": "https://newteditor.org/color-scheme-images/cd11_3d.png",
  "#9999ff": "https://newteditor.org/color-scheme-images/cd12_3d.png",
  "#ffc3fa": "https://newteditor.org/color-scheme-images/cd13_3d.png",
};

appUtilities.mapColorSchemes = mapColorSchemes = {
  black_white: {
    name: "Black and white",
    preview: ["#ffffff", "#000000"],
    values: {
      "unspecified entity": "#ffffff",
      "simple chemical": "#ffffff",
      macromolecule: "#ffffff",
      "nucleic acid feature": "#ffffff",
      "perturbing agent": "#ffffff",
      "empty set": "#ffffff",
      complex: "#ffffff",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#707070",
      dissociation: "#ffffff",
      phenotype: "#ffffff",
      tag: "#ffffff",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#ffffff",
      submap: "#ffffff",
      //SBML
      gene: "#ffffff",
      rna: "#ffffff",
      "antisense rna": "#ffffff",
      "simple molecule": "#ffffff",
      "unknown molecule": "#707070",
      "phenotype sbml": "#ffffff",
      drug: "#ffffff",
      protein: "#ffffff",
      "truncated protein": "#ffffff",
      "ion channel": "#ffffff",
      receptor: "#ffffff",
      ion: "#ffffff",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#707070",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#ffffff",
      compartment: "#ffffff",
      // AF
      "BA plain": "#ffffff",
      "BA unspecified entity": "#ffffff",
      "BA simple chemical": "#ffffff",
      "BA macromolecule": "#ffffff",
      "BA nucleic acid feature": "#ffffff",
      "BA perturbing agent": "#ffffff",
      "BA complex": "#ffffff",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#ffffff",
      "SIF simple chemical": "#ffffff",
    },
  },
  greyscale: {
    name: "Greyscale",
    preview: ["#ffffff", "#f0f0f0", "#d9d9d9", "#bdbdbd"],
    invert: "inverse_greyscale",
    values: {
      "unspecified entity": "#ffffff",
      "simple chemical": "#bdbdbd",
      macromolecule: "#bdbdbd",
      "nucleic acid feature": "#bdbdbd",
      "perturbing agent": "#bdbdbd",
      "empty set": "#ffffff",
      complex: "#d9d9d9",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#ffffff",
      tag: "#ffffff",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f0f0f0",
      submap: "#f0f0f0",
      //SBML
      gene: "#bdbdbd",
      rna: "#bdbdbd",
      "antisense rna": "#bdbdbd",
      "simple molecule": "#bdbdbd",
      "unknown molecule": "#ffffff",
      "phenotype sbml": "#ffffff",
      drug: "#bdbdbd",
      protein: "#bdbdbd",
      "truncated protein": "#bdbdbd",
      "ion channel": "#bdbdbd",
      receptor: "#bdbdbd",
      ion: "#bdbdbd",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#d9d9d9",
      compartment: "#f0f0f0",
      // AF
      "BA plain": "#ffffff",
      "BA unspecified entity": "#ffffff",
      "BA simple chemical": "#bdbdbd",
      "BA macromolecule": "#bdbdbd",
      "BA nucleic acid feature": "#bdbdbd",
      "BA perturbing agent": "#bdbdbd",
      "BA complex": "#d9d9d9",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#d9d9d9",
      "SIF simple chemical": "#f0f0f0",
    },
  },
  inverse_greyscale: {
    name: "Inverse greyscale",
    preview: ["#bdbdbd", "#d9d9d9", "#f0f0f0", "#ffffff"],
    invert: "greyscale",
    values: {
      "unspecified entity": "#f0f0f0",
      "simple chemical": "#f0f0f0",
      macromolecule: "#f0f0f0",
      "nucleic acid feature": "#f0f0f0",
      "perturbing agent": "#f0f0f0",
      "empty set": "#f0f0f0",
      complex: "#d9d9d9",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#f0f0f0",
      tag: "#f0f0f0",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#bdbdbd",
      submap: "#bdbdbd",
      //SBML
      gene: "#f0f0f0",
      rna: "#f0f0f0",
      "antisense rna": "#f0f0f0",
      "simple molecule": "#f0f0f0",
      "unknown molecule": "#f0f0f0",
      "phenotype sbml": "#f0f0f0",
      drug: "#f0f0f0",
      protein: "#f0f0f0",
      "truncated protein": "#f0f0f0",
      "ion channel": "#f0f0f0",
      receptor: "#f0f0f0",
      ion: "#f0f0f0",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#f0f0f0",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#d9d9d9",
      compartment: "#bdbdbd",
      // AF
      "BA plain": "#f0f0f0",
      "BA unspecified entity": "#f0f0f0",
      "BA simple chemical": "#f0f0f0",
      "BA macromolecule": "#f0f0f0",
      "BA nucleic acid feature": "#f0f0f0",
      "BA perturbing agent": "#f0f0f0",
      "BA complex": "#d9d9d9",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#f0f0f0",
      "SIF simple chemical": "#d9d9d9",
    },
  },
  blue_scale: {
    name: "Blue scale",
    preview: ["#ffffff", "#eff3ff", "#c6dbef", "#9ecae1"],
    invert: "inverse_blue_scale",
    values: {
      "unspecified entity": "#9ecae1",
      "simple chemical": "#9ecae1",
      macromolecule: "#9ecae1",
      "nucleic acid feature": "#9ecae1",
      "perturbing agent": "#9ecae1",
      "empty set": "#9ecae1",
      complex: "#c6dbef",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#9ecae1",
      tag: "#9ecae1",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#eff3ff",
      submap: "#eff3ff",
      //SBML
      gene: "#9ecae1",
      rna: "#9ecae1",
      "antisense rna": "#9ecae1",
      "simple molecule": "#9ecae1",
      "unknown molecule": "#9ecae1",
      "phenotype sbml": "#9ecae1",
      drug: "#9ecae1",
      protein: "#9ecae1",
      "truncated protein": "#9ecae1",
      "ion channel": "#9ecae1",
      receptor: "#9ecae1",
      ion: "#9ecae1",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#9ecae1",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#c6dbef",
      compartment: "#eff3ff",
      // AF
      "BA plain": "#9ecae1",
      "BA unspecified entity": "#9ecae1",
      "BA simple chemical": "#9ecae1",
      "BA macromolecule": "#9ecae1",
      "BA nucleic acid feature": "#9ecae1",
      "BA perturbing agent": "#9ecae1",
      "BA complex": "#c6dbef",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#c6dbef",
      "SIF simple chemical": "#eff3ff",
    },
  },
  inverse_blue_scale: {
    name: "Inverse blue scale",
    preview: ["#9ecae1", "#c6dbef", "#eff3ff", "#ffffff"],
    invert: "blue_scale",
    values: {
      "unspecified entity": "#eff3ff",
      "simple chemical": "#eff3ff",
      macromolecule: "#eff3ff",
      "nucleic acid feature": "#eff3ff",
      "perturbing agent": "#eff3ff",
      "empty set": "#eff3ff",
      complex: "#c6dbef",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#eff3ff",
      tag: "#eff3ff",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#9ecae1",
      submap: "#9ecae1",
      //SBML
      gene: "#eff3ff",
      rna: "#eff3ff",
      "antisense rna": "#eff3ff",
      "simple molecule": "#eff3ff",
      "unknown molecule": "#eff3ff",
      "phenotype sbml": "#eff3ff",
      drug: "#eff3ff",
      protein: "#eff3ff",
      "truncated protein": "#eff3ff",
      "ion channel": "#eff3ff",
      receptor: "#eff3ff",
      ion: "#eff3ff",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#eff3ff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#c6dbef",
      compartment: "#9ecae1",

      // AF
      "BA plain": "#eff3ff",
      "BA unspecified entity": "#eff3ff",
      "BA simple chemical": "#eff3ff",
      "BA macromolecule": "#eff3ff",
      "BA nucleic acid feature": "#eff3ff",
      "BA perturbing agent": "#eff3ff",
      "BA complex": "#c6dbef",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#eff3ff",
      "SIF simple chemical": "#c6dbef",
    },
  },
  opposed_red_blue: {
    name: "Red blue",
    preview: ["#f4a582", "#fddbc7", "#f7f7f7", "#d1e5f0", "#92c5de"],
    invert: "opposed_red_blue2",
    values: {
      "unspecified entity": "#f7f7f7",
      "simple chemical": "#fddbc7",
      macromolecule: "#92c5de",
      "nucleic acid feature": "#f4a582",
      "perturbing agent": "#f7f7f7",
      "empty set": "#f7f7f7",
      complex: "#d1e5f0",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#f7f7f7",
      tag: "#f7f7f7",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f7f7f7",
      submap: "#f7f7f7",
      //SBML
      gene: "#f4a582",
      rna: "#f4a582",
      "antisense rna": "#f4a582",
      "simple molecule": "#fddbc7",
      "unknown molecule": "#f7f7f7",
      "phenotype sbml": "#f7f7f7",
      drug: "#f4a582",
      protein: "#92c5de",
      "truncated protein": "#92c5de",
      "ion channel": "#92c5de",
      receptor: "#92c5de",
      ion: "#fddbc7",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#f7f7f7",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#d1e5f0",
      compartment: "#f7f7f7",
      // AF
      "BA plain": "#f7f7f7",
      "BA unspecified entity": "#f7f7f7",
      "BA simple chemical": "#fddbc7",
      "BA macromolecule": "#92c5de",
      "BA nucleic acid feature": "#f4a582",
      "BA perturbing agent": "#f7f7f7",
      "BA complex": "#d1e5f0",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#92c5de",
      "SIF simple chemical": "#f4a582",
    },
  },
  opposed_red_blue2: {
    name: "Red blue 2",
    preview: ["#92c5de", "#d1e5f0", "#f7f7f7", "#fddbc7", "#f4a582"],
    invert: "opposed_red_blue",
    values: {
      "unspecified entity": "#f7f7f7",
      "simple chemical": "#d1e5f0",
      macromolecule: "#f4a582",
      "nucleic acid feature": "#92c5de",
      "perturbing agent": "#f7f7f7",
      "empty set": "#f7f7f7",
      complex: "#fddbc7",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#f7f7f7",
      tag: "#f7f7f7",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f7f7f7",
      submap: "#f7f7f7",
      //SBML
      gene: "#92c5de",
      rna: "#92c5de",
      "antisense rna": "#92c5de",
      "simple molecule": "#d1e5f0",
      "unknown molecule": "#f7f7f7",
      "phenotype sbml": "#f7f7f7",
      drug: "#92c5de",
      protein: "#f4a582",
      "truncated protein": "#f4a582",
      "ion channel": "#f4a582",
      receptor: "#f4a582",
      ion: "#d1e5f0",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#f7f7f7",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#fddbc7",
      compartment: "#f7f7f7",
      // AF
      "BA plain": "#f7f7f7",
      "BA unspecified entity": "#f7f7f7",
      "BA simple chemical": "#d1e5f0",
      "BA macromolecule": "#f4a582",
      "BA nucleic acid feature": "#92c5de",
      "BA perturbing agent": "#f7f7f7",
      "BA complex": "#fddbc7",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#f4a582",
      "SIF simple chemical": "#92c5de",
    },
  },
  opposed_green_brown: {
    name: "Green brown",
    preview: ["#dfc27d", "#f6e8c3", "#f5f5f5", "#c7eae5", "#80cdc1"],
    invert: "opposed_green_brown2",
    values: {
      "unspecified entity": "#f5f5f5",
      "simple chemical": "#f6e8c3",
      macromolecule: "#80cdc1",
      "nucleic acid feature": "#dfc27d",
      "perturbing agent": "#f5f5f5",
      "empty set": "#f5f5f5",
      complex: "#c7eae5",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#f5f5f5",
      tag: "#f5f5f5",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f5f5f5",
      submap: "#f5f5f5",
      //SBML
      gene: "#dfc27d",
      rna: "#dfc27d",
      "antisense rna": "#dfc27d",
      "simple molecule": "#f6e8c3",
      "unknown molecule": "#f5f5f5",
      "phenotype sbml": "#f5f5f5",
      drug: "#dfc27d",
      protein: "#80cdc1",
      "truncated protein": "#80cdc1",
      "ion channel": "#80cdc1",
      receptor: "#80cdc1",
      ion: "#f6e8c3",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#f5f5f5",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#c7eae5",
      compartment: "#f5f5f5",
      // AF
      "BA plain": "#f5f5f5",
      "BA unspecified entity": "#f5f5f5",
      "BA simple chemical": "#f6e8c3",
      "BA macromolecule": "#80cdc1",
      "BA nucleic acid feature": "#dfc27d",
      "BA perturbing agent": "#f5f5f5",
      "BA complex": "#c7eae5",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#80cdc1",
      "SIF simple chemical": "#dfc27d",
    },
  },
  opposed_green_brown2: {
    name: "Green brown 2",
    preview: ["#80cdc1", "#c7eae5", "#f5f5f5", "#f6e8c3", "#dfc27d"],
    invert: "opposed_green_brown",
    values: {
      "unspecified entity": "#f5f5f5",
      "simple chemical": "#c7eae5",
      macromolecule: "#dfc27d",
      "nucleic acid feature": "#80cdc1",
      "perturbing agent": "#f5f5f5",
      "empty set": "#f5f5f5",
      complex: "#f6e8c3",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#f5f5f5",
      tag: "#f5f5f5",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f5f5f5",
      submap: "#f5f5f5",
      //SBML
      gene: "#80cdc1",
      rna: "#80cdc1",
      "antisense rna": "#80cdc1",
      "simple molecule": "#c7eae5",
      "unknown molecule": "#f5f5f5",
      "phenotype sbml": "#f5f5f5",
      drug: "#80cdc1",
      protein: "#dfc27d",
      "truncated protein": "#dfc27d",
      "ion channel": "#dfc27d",
      receptor: "#dfc27d",
      ion: "#c7eae5",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#f5f5f5",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#f6e8c3",
      compartment: "#f5f5f5",
      // AF
      "BA plain": "#f5f5f5",
      "BA unspecified entity": "#f5f5f5",
      "BA simple chemical": "#c7eae5",
      "BA macromolecule": "#dfc27d",
      "BA nucleic acid feature": "#80cdc1",
      "BA perturbing agent": "#f5f5f5",
      "BA complex": "#f6e8c3",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#dfc27d",
      "SIF simple chemical": "#80cdc1",
    },
  },
  opposed_purple_brown: {
    name: "Purple brown",
    preview: ["#fdb863", "#fee0b6", "#f7f7f7", "#d8daeb", "#b2abd2"],
    invert: "opposed_purple_brown2",
    values: {
      "unspecified entity": "#f7f7f7",
      "simple chemical": "#fee0b6",
      macromolecule: "#b2abd2",
      "nucleic acid feature": "#fdb863",
      "perturbing agent": "#f7f7f7",
      "empty set": "#f7f7f7",
      complex: "#d8daeb",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#f7f7f7",
      tag: "#f7f7f7",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f7f7f7",
      submap: "#f7f7f7",
      //SBML
      gene: "#fdb863",
      rna: "#fdb863",
      "antisense rna": "#fdb863",
      "simple molecule": "#fee0b6",
      "unknown molecule": "#f7f7f7",
      "phenotype sbml": "#f7f7f7",
      drug: "#fdb863",
      protein: "#b2abd2",
      "truncated protein": "#b2abd2",
      "ion channel": "#b2abd2",
      receptor: "#b2abd2",
      ion: "#fee0b6",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#f7f7f7",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#d8daeb",
      compartment: "#f7f7f7",
      // AF
      "BA plain": "#f7f7f7",
      "BA unspecified entity": "#f7f7f7",
      "BA simple chemical": "#fee0b6",
      "BA macromolecule": "#b2abd2",
      "BA nucleic acid feature": "#fdb863",
      "BA perturbing agent": "#f7f7f7",
      "BA complex": "#d8daeb",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#b2abd2",
      "SIF simple chemical": "#fdb863",
    },
  },
  opposed_purple_brown2: {
    name: "Purple brown 2",
    preview: ["#b2abd2", "#d8daeb", "#f7f7f7", "#fee0b6", "#fdb863"],
    invert: "opposed_purple_brown",
    values: {
      "unspecified entity": "#f7f7f7",
      "simple chemical": "#d8daeb",
      macromolecule: "#fdb863",
      "nucleic acid feature": "#b2abd2",
      "perturbing agent": "#f7f7f7",
      "empty set": "#f7f7f7",
      complex: "#fee0b6",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#f7f7f7",
      tag: "#f7f7f7",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f7f7f7",
      submap: "#f7f7f7",
      //SBML
      gene: "#b2abd2",
      rna: "#b2abd2",
      "antisense rna": "#b2abd2",
      "simple molecule": "#d8daeb",
      "unknown molecule": "#f7f7f7",
      "phenotype sbml": "#f7f7f7",
      drug: "#b2abd2",
      protein: "#fdb863",
      "truncated protein": "#fdb863",
      "ion channel": "#fdb863",
      receptor: "#fdb863",
      ion: "#d8daeb",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#f7f7f7",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#fee0b6",
      compartment: "#f7f7f7",
      // AF
      "BA plain": "#f7f7f7",
      "BA unspecified entity": "#f7f7f7",
      "BA simple chemical": "#d8daeb",
      "BA macromolecule": "#fdb863",
      "BA nucleic acid feature": "#b2abd2",
      "BA perturbing agent": "#f7f7f7",
      "BA complex": "#fee0b6",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#fdb863",
      "SIF simple chemical": "#b2abd2",
    },
  },
  opposed_purple_green: {
    name: "Purple green",
    preview: ["#a6dba0", "#d9f0d3", "#f7f7f7", "#e7d4e8", "#c2a5cf"],
    invert: "opposed_purple_green2",
    values: {
      "unspecified entity": "#f7f7f7",
      "simple chemical": "#d9f0d3",
      macromolecule: "#c2a5cf",
      "nucleic acid feature": "#a6dba0",
      "perturbing agent": "#f7f7f7",
      "empty set": "#f7f7f7",
      complex: "#e7d4e8",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#f7f7f7",
      tag: "#f7f7f7",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f7f7f7",
      submap: "#f7f7f7",
      //SBML
      gene: "#a6dba0",
      rna: "#a6dba0",
      "antisense rna": "#a6dba0",
      "simple molecule": "#d9f0d3",
      "unknown molecule": "#f7f7f7",
      "phenotype sbml": "#f7f7f7",
      drug: "#a6dba0",
      protein: "#c2a5cf",
      "truncated protein": "#c2a5cf",
      "ion channel": "#c2a5cf",
      receptor: "#c2a5cf",
      ion: "#d9f0d3",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#f7f7f7",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#e7d4e8",
      compartment: "#f7f7f7",
      // AF
      "BA plain": "#f7f7f7",
      "BA unspecified entity": "#f7f7f7",
      "BA simple chemical": "#d9f0d3",
      "BA macromolecule": "#c2a5cf",
      "BA nucleic acid feature": "#a6dba0",
      "BA perturbing agent": "#f7f7f7",
      "BA complex": "#e7d4e8",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#c2a5cf",
      "SIF simple chemical": "#a6dba0",
    },
  },
  opposed_purple_green2: {
    name: "Purple green 2",
    preview: ["#c2a5cf", "#e7d4e8", "#f7f7f7", "#d9f0d3", "#a6dba0"],
    invert: "opposed_purple_green",
    values: {
      "unspecified entity": "#f7f7f7",
      "simple chemical": "#e7d4e8",
      macromolecule: "#a6dba0",
      "nucleic acid feature": "#c2a5cf",
      "perturbing agent": "#f7f7f7",
      "empty set": "#f7f7f7",
      complex: "#d9f0d3",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#f7f7f7",
      tag: "#f7f7f7",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f7f7f7",
      submap: "#f7f7f7",
      //SBML
      gene: "#c2a5cf",
      rna: "#c2a5cf",
      "antisense rna": "#c2a5cf",
      "simple molecule": "#e7d4e8",
      "unknown molecule": "#f7f7f7",
      "phenotype sbml": "#f7f7f7",
      drug: "#c2a5cf",
      protein: "#a6dba0",
      "truncated protein": "#a6dba0",
      "ion channel": "#a6dba0",
      receptor: "#a6dba0",
      ion: "#e7d4e8",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#f7f7f7",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#d9f0d3",
      compartment: "#f7f7f7",
      // AF
      "BA plain": "#f7f7f7",
      "BA unspecified entity": "#f7f7f7",
      "BA simple chemical": "#e7d4e8",
      "BA macromolecule": "#a6dba0",
      "BA nucleic acid feature": "#c2a5cf",
      "BA perturbing agent": "#f7f7f7",
      "BA complex": "#d9f0d3",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#a6dba0",
      "SIF simple chemical": "#c2a5cf",
    },
  },
  opposed_grey_red: {
    name: "Grey red",
    preview: ["#bababa", "#e0e0e0", "#ffffff", "#fddbc7", "#f4a582"],
    invert: "opposed_grey_red2",
    values: {
      "unspecified entity": "#ffffff",
      "simple chemical": "#e0e0e0",
      macromolecule: "#f4a582",
      "nucleic acid feature": "#bababa",
      "perturbing agent": "#ffffff",
      "empty set": "#ffffff",
      complex: "#fddbc7",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#ffffff",
      tag: "#ffffff",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#ffffff",
      submap: "#ffffff",
      //SBML
      gene: "#bababa",
      rna: "#bababa",
      "antisense rna": "#bababa",
      "simple molecule": "#e0e0e0",
      "unknown molecule": "#ffffff",
      "phenotype sbml": "#ffffff",
      drug: "#bababa",
      protein: "#f4a582",
      "truncated protein": "#f4a582",
      "ion channel": "#f4a582",
      receptor: "#f4a582",
      ion: "#e0e0e0",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#fddbc7",
      compartment: "#ffffff",
      // AF
      "BA plain": "#ffffff",
      "BA unspecified entity": "#ffffff",
      "BA simple chemical": "#e0e0e0",
      "BA macromolecule": "#f4a582",
      "BA nucleic acid feature": "#bababa",
      "BA perturbing agent": "#ffffff",
      "BA complex": "#fddbc7",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#f4a582",
      "SIF simple chemical": "#bababa",
    },
  },
  opposed_grey_red2: {
    name: "Grey red 2",
    preview: ["#f4a582", "#fddbc7", "#ffffff", "#e0e0e0", "#bababa"],
    invert: "opposed_grey_red",
    values: {
      "unspecified entity": "#ffffff",
      "simple chemical": "#fddbc7",
      macromolecule: "#bababa",
      "nucleic acid feature": "#f4a582",
      "perturbing agent": "#ffffff",
      "empty set": "#ffffff",
      complex: "#e0e0e0",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#ffffff",
      tag: "#ffffff",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#ffffff",
      submap: "#ffffff",
      //SBML
      gene: "#f4a582",
      rna: "#f4a582",
      "antisense rna": "#f4a582",
      "simple molecule": "#fddbc7",
      "unknown molecule": "#ffffff",
      "phenotype sbml": "#ffffff",
      drug: "#f4a582",
      protein: "#bababa",
      "truncated protein": "#bababa",
      "ion channel": "#bababa",
      receptor: "#bababa",
      ion: "#fddbc7",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#e0e0e0",
      compartment: "#ffffff",
      // AF
      "BA plain": "#ffffff",
      "BA unspecified entity": "#ffffff",
      "BA simple chemical": "#fddbc7",
      "BA macromolecule": "#bababa",
      "BA nucleic acid feature": "#f4a582",
      "BA perturbing agent": "#ffffff",
      "BA complex": "#e0e0e0",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#bababa",
      "SIF simple chemical": "#f4a582",
      //SBML
      "unknown molecule": "#ffffff",
    },
  },
  hybrid_pd_af: {
    name: "Hybrid PD-AF",
    preview: ["#f4a582", "#fee0b6", "#f7f7f7", "#d1e5f0", "#9ecae1"],
    invert: "hybrid_pd_af2",
    values: {
      "unspecified entity": "#cccccc",
      "simple chemical": "#d1e5f0",
      macromolecule: "#92c5de",
      "nucleic acid feature": "#9ecae1",
      "perturbing agent": "#f7f7f7",
      "empty set": "#ffffff",
      complex: "#d1e5f0",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#bdbdbd",
      tag: "#bdbdbd",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f7f7f7",
      submap: "#e5f5f9",
      //SBML
      gene: "#f4a582",
      rna: "#f4a582",
      "antisense rna": "#f4a582",
      "simple molecule": "#fddbc7",
      "unknown molecule": "#707070",
      "phenotype sbml": "#bdbdbd",
      drug: "#f4a582",
      protein: "#92c5de",
      "truncated protein": "#92c5de",
      "ion channel": "#92c5de",
      receptor: "#92c5de",
      ion: "#fddbc7",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#707070",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#d1e5f0",
      compartment: "#f7f7f7",
      // AF
      "BA plain": "#fddbc7",
      "BA unspecified entity": "#fddbc7",
      "BA simple chemical": "#fddbc7",
      "BA macromolecule": "#f4a582",
      "BA nucleic acid feature": "#f4a582",
      "BA perturbing agent": "#fddbc7",
      "BA complex": "#f4a582",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#92c5de",
      "SIF simple chemical": "#9ecae1",
    },
  },
  hybrid_pd_af2: {
    name: "Hybrid PD-AF 2",
    preview: ["#9ecae1", "#d1e5f0", "#f7f7f7", "#fee0b6", "#f4a582"],
    invert: "hybrid_pd_af",
    values: {
      "unspecified entity": "#cccccc",
      "simple chemical": "#fddbc7",
      macromolecule: "#f4a582",
      "nucleic acid feature": "#f4a582",
      "perturbing agent": "#f7f7f7",
      "empty set": "#ffffff",
      complex: "#fee0b6",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#bdbdbd",
      tag: "#bdbdbd",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#f7f7f7",
      submap: "#e5f5f9",
      //SBML
      gene: "#9ecae1",
      rna: "#9ecae1",
      "antisense rna": "#9ecae1",
      "simple molecule": "#fddbc7",
      "unknown molecule": "#bdbdbd",
      "phenotype sbml": "#bdbdbd",
      drug: "#9ecae1",
      protein: "#f4a582",
      "truncated protein": "#f4a582",
      "ion channel": "#f4a582",
      receptor: "#f4a582",
      ion: "#fddbc7",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#707070",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#fee0b6",
      compartment: "#f7f7f7",
      // AF
      "BA plain": "#d1e5f0",
      "BA unspecified entity": "#d1e5f0",
      "BA simple chemical": "#d1e5f0",
      "BA macromolecule": "#92c5de",
      "BA nucleic acid feature": "#9ecae1",
      "BA perturbing agent": "#d1e5f0",
      "BA complex": "#92c5de",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#f4a582",
      "SIF simple chemical": "#fddbc7",
    },
  },
  cell_designer: {
    name: "Cell Designer",
    preview: ["#ffff66", "#ccffcc", "#66ff66", "#cc99ff", "#cccc00"],
    values: {
      "unspecified entity": "#cccccc",
      "simple chemical": "#ccff66",
      macromolecule: "#ccffcc",
      "nucleic acid feature": "#ffffff",
      "perturbing agent": "#ffffff",
      "empty set": "#ffffff",
      complex: "#ffffff",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#cc99ff",
      tag: "#66ff66",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#ffffff",
      submap: "#ffffcc",
      //SBML
      gene: "#ffff66",
      rna: "#66ff66",
      "antisense rna": "#ff6666",
      "simple molecule": "#ccff66",
      "unknown molecule": "#707070",
      "phenotype sbml": "#cc99ff",
      drug: "#ffc3fa",
      protein: "#ccffcc",
      "truncated protein": "#ffcccc",
      "ion channel": "#ccffff",
      receptor: "#ffffcc",
      ion: "#9999ff",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#707070",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#ffffff",
      compartment: "#ffffff",
      // AF
      "BA plain": "#ccffcc",
      "BA unspecified entity": "#ccffcc",
      "BA simple chemical": "#ccff66",
      "BA macromolecule": "#ccffcc",
      "BA nucleic acid feature": "#ccffcc",
      "BA perturbing agent": "#ccffcc",
      "BA complex": "#ccffcc",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#ccffcc",
      "SIF simple chemical": "#ccff66",
    },
  },
  pure_white: {
    name: "Pure White",
    preview: ["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"],
    values: {
      "unspecified entity": "#ffffff",
      "simple chemical": "#ffffff",
      macromolecule: "#ffffff",
      "nucleic acid feature": "#ffffff",
      "perturbing agent": "#ffffff",
      "empty set": "#ffffff",
      complex: "#ffffff",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      association: "#ffffff",
      dissociation: "#ffffff",
      phenotype: "#ffffff",
      tag: "#ffffff",
      consumption: "#ffffff",
      production: "#ffffff",
      modulation: "#ffffff",
      stimulation: "#ffffff",
      catalysis: "#ffffff",
      inhibition: "#ffffff",
      "necessary stimulation": "#ffffff",
      "logic arc": "#ffffff",
      "equivalence arc": "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      compartment: "#ffffff",
      submap: "#ffffff",
      //SBML
      gene: "#ffffff",
      rna: "#ffffff",
      "antisense rna": "#ffffff",
      "simple molecule": "#ffffff",
      "unknown molecule": "#ffffff",
      "phenotype sbml": "#ffffff",
      drug: "#ffffff",
      protein: "#ffffff",
      "truncated protein": "#ffffff",
      "ion channel": "#ffffff",
      receptor: "#ffffff",
      ion: "#ffffff",
      process: "#ffffff",
      "omitted process": "#ffffff",
      "uncertain process": "#ffffff",
      "truncated process": "#ffffff",
      dissociation: "#ffffff",
      degradation: "#ffffff",
      and: "#ffffff",
      or: "#ffffff",
      not: "#ffffff",
      association: "#ffffff",
      "unknown logical operator": "#ffffff",
      "complex sbml": "#ffffff",
      compartment: "#ffffff",
      // AF
      "BA plain": "#ffffff",
      "BA unspecified entity": "#ffffff",
      "BA simple chemical": "#ffffff",
      "BA macromolecule": "#ffffff",
      "BA nucleic acid feature": "#ffffff",
      "BA perturbing agent": "#ffffff",
      "BA complex": "#ffffff",
      delay: "#ffffff",
      // SIF
      "SIF macromolecule": "#ffffff",
      "SIF simple chemical": "#ffffff",
    },
  },
};
// set multimers to be the same as their original elements
// just to avoid typing it manually in the mapColorSchemes dictionary
for (var scheme in mapColorSchemes) {
  mapColorSchemes[scheme]["values"]["nucleic acid feature multimer"] =
    mapColorSchemes[scheme]["values"]["nucleic acid feature"];
  mapColorSchemes[scheme]["values"]["macromolecule multimer"] =
    mapColorSchemes[scheme]["values"]["macromolecule"];
  mapColorSchemes[scheme]["values"]["simple chemical multimer"] =
    mapColorSchemes[scheme]["values"]["simple chemical"];
  mapColorSchemes[scheme]["values"]["complex multimer"] =
    mapColorSchemes[scheme]["values"]["complex"];

  //For SBML
  //Multimer
  mapColorSchemes[scheme]["values"]["gene multimer"] =
    mapColorSchemes[scheme]["values"]["gene"];
  mapColorSchemes[scheme]["values"]["rna multimer"] =
    mapColorSchemes[scheme]["values"]["rna"];
  mapColorSchemes[scheme]["values"]["antisense rna multimer"] =
    mapColorSchemes[scheme]["values"]["antisense rna"];
  mapColorSchemes[scheme]["values"]["simple molecule multimer"] =
    mapColorSchemes[scheme]["values"]["simple molecule"];
  mapColorSchemes[scheme]["values"]["unkown molecule multimer"] =
    mapColorSchemes[scheme]["values"]["unkown molecule"];
  mapColorSchemes[scheme]["values"]["phenotype sbml multimer"] =
    mapColorSchemes[scheme]["values"]["phenotype sbml"];
  mapColorSchemes[scheme]["values"]["drug multimer"] =
    mapColorSchemes[scheme]["values"]["drug"];
  mapColorSchemes[scheme]["values"]["protein multimer"] =
    mapColorSchemes[scheme]["values"]["protein"];
  mapColorSchemes[scheme]["values"]["truncated protein multimer"] =
    mapColorSchemes[scheme]["values"]["truncated protein"];
  mapColorSchemes[scheme]["values"]["ion channel multimer"] =
    mapColorSchemes[scheme]["values"]["ion channel"];
  mapColorSchemes[scheme]["values"]["receptor multimer"] =
    mapColorSchemes[scheme]["values"]["receptor"];
  mapColorSchemes[scheme]["values"]["ion multimer"] =
    mapColorSchemes[scheme]["values"]["ion"];
  mapColorSchemes[scheme]["values"]["complex sbml multimer"] =
    mapColorSchemes[scheme]["values"]["complex sbml"];

  //Active
  mapColorSchemes[scheme]["values"]["active protein"] =
    mapColorSchemes[scheme]["values"]["protein"];
  mapColorSchemes[scheme]["values"]["active truncated protein"] =
    mapColorSchemes[scheme]["values"]["truncated protein"];
  mapColorSchemes[scheme]["values"]["active ion channel"] =
    mapColorSchemes[scheme]["values"]["active ion channel"];
  mapColorSchemes[scheme]["values"]["active receptor"] =
    mapColorSchemes[scheme]["values"]["receptor"];
  mapColorSchemes[scheme]["values"]["active complex sbml"] =
    mapColorSchemes[scheme]["values"]["complex sbml"];

  //Active and mutimer
  mapColorSchemes[scheme]["values"]["active protein multimer"] =
    mapColorSchemes[scheme]["values"]["protein"];
  mapColorSchemes[scheme]["values"]["active truncated protein multimer"] =
    mapColorSchemes[scheme]["values"]["truncated protein"];
  mapColorSchemes[scheme]["values"]["active ion channel multimer"] =
    mapColorSchemes[scheme]["values"]["active ion channel"];
  mapColorSchemes[scheme]["values"]["active receptor multimer"] =
    mapColorSchemes[scheme]["values"]["receptor"];
  mapColorSchemes[scheme]["values"]["active complex sbml multimer"] =
    mapColorSchemes[scheme]["values"]["complex sbml"];

  //Hypothetical
  mapColorSchemes[scheme]["values"]["hypothetical gene"] =
    mapColorSchemes[scheme]["values"]["gene"];
  mapColorSchemes[scheme]["values"]["hypothetical rna"] =
    mapColorSchemes[scheme]["values"]["rna"];
  mapColorSchemes[scheme]["values"]["hypothetical antisense rna"] =
    mapColorSchemes[scheme]["values"]["antisense rna"];
  mapColorSchemes[scheme]["values"]["hypothetical simple molecule"] =
    mapColorSchemes[scheme]["values"]["simple molecule"];
  mapColorSchemes[scheme]["values"]["hypothetical unkown molecule"] =
    mapColorSchemes[scheme]["values"]["unkown molecule"];
  mapColorSchemes[scheme]["values"]["hypothetical phenotype sbml"] =
    mapColorSchemes[scheme]["values"]["phenotype sbml"];
  mapColorSchemes[scheme]["values"]["hypothetical drug"] =
    mapColorSchemes[scheme]["values"]["drug"];
  mapColorSchemes[scheme]["values"]["hypothetical protein"] =
    mapColorSchemes[scheme]["values"]["protein"];
  mapColorSchemes[scheme]["values"]["hypothetical truncated protein"] =
    mapColorSchemes[scheme]["values"]["truncated protein"];
  mapColorSchemes[scheme]["values"]["hypothetical ion channel"] =
    mapColorSchemes[scheme]["values"]["ion channel"];
  mapColorSchemes[scheme]["values"]["hypothetical receptor"] =
    mapColorSchemes[scheme]["values"]["receptor"];
  mapColorSchemes[scheme]["values"]["hypothetical ion"] =
    mapColorSchemes[scheme]["values"]["ion"];
  mapColorSchemes[scheme]["values"]["hypothetical complex sbml"] =
    mapColorSchemes[scheme]["values"]["complex sbml"];

  //Hypothetical and Multimer
  mapColorSchemes[scheme]["values"]["hypothetical gene multimer"] =
    mapColorSchemes[scheme]["values"]["gene"];
  mapColorSchemes[scheme]["values"]["hypothetical rna multimer"] =
    mapColorSchemes[scheme]["values"]["rna"];
  mapColorSchemes[scheme]["values"]["hypothetical antisense rna multimer"] =
    mapColorSchemes[scheme]["values"]["antisense rna"];
  mapColorSchemes[scheme]["values"]["hypothetical simple molecule multimer"] =
    mapColorSchemes[scheme]["values"]["simple molecule"];
  mapColorSchemes[scheme]["values"]["hypothetical unkown molecule multimer"] =
    mapColorSchemes[scheme]["values"]["unkown molecule"];
  mapColorSchemes[scheme]["values"]["hypothetical phenotype sbml multimer"] =
    mapColorSchemes[scheme]["values"]["phenotype sbml"];
  mapColorSchemes[scheme]["values"]["hypothetical drug multimer"] =
    mapColorSchemes[scheme]["values"]["drug"];
  mapColorSchemes[scheme]["values"]["hypothetical protein multimer"] =
    mapColorSchemes[scheme]["values"]["protein"];
  mapColorSchemes[scheme]["values"]["hypothetical truncated protein multimer"] =
    mapColorSchemes[scheme]["values"]["truncated protein"];
  mapColorSchemes[scheme]["values"]["hypothetical ion channel multimer"] =
    mapColorSchemes[scheme]["values"]["ion channel"];
  mapColorSchemes[scheme]["values"]["hypothetical receptor multimer"] =
    mapColorSchemes[scheme]["values"]["receptor"];
  mapColorSchemes[scheme]["values"]["hypothetical ion multimer"] =
    mapColorSchemes[scheme]["values"]["ion"];
  mapColorSchemes[scheme]["values"]["hypothetical complex sbml multimer"] =
    mapColorSchemes[scheme]["values"]["complex sbml"];

  //Active and Hypothetical
  mapColorSchemes[scheme]["values"]["active hypothetical protein"] =
    mapColorSchemes[scheme]["values"]["protein"];
  mapColorSchemes[scheme]["values"]["active hypothetical truncated protein"] =
    mapColorSchemes[scheme]["values"]["truncated protein"];
  mapColorSchemes[scheme]["values"]["active hypothetical ion channel"] =
    mapColorSchemes[scheme]["values"]["ion channel"];
  mapColorSchemes[scheme]["values"]["active hypothetical receptor"] =
    mapColorSchemes[scheme]["values"]["receptor"];
  mapColorSchemes[scheme]["values"]["active hypothetical complex sbml"] =
    mapColorSchemes[scheme]["values"]["complex sbml"];

  //Active, Hypothetical, and Multimer
  mapColorSchemes[scheme]["values"]["active hypothetical protein multimer"] =
    mapColorSchemes[scheme]["values"]["protein"];
  mapColorSchemes[scheme]["values"][
    "active hypothetical truncated protein multimer"
  ] = mapColorSchemes[scheme]["values"]["truncated protein"];
  mapColorSchemes[scheme]["values"][
    "active hypothetical ion channel multimer"
  ] = mapColorSchemes[scheme]["values"]["ion channel"];
  mapColorSchemes[scheme]["values"]["active hypothetical receptor multimer"] =
    mapColorSchemes[scheme]["values"]["receptor"];
  mapColorSchemes[scheme]["values"][
    "active hypothetical complex sbml multimer"
  ] = mapColorSchemes[scheme]["values"]["complex sbml"];
}

appUtilities.getCompartmentBorderColorForScheme = function (schemeId) {
  schemeId = Array.isArray(schemeId) ? schemeId[0] : schemeId;

  var defaultBorderColor = "#555555";
  var cellDesignerBorderColor = "#cccc00";

  if (schemeId === "cell_designer") {
    return cellDesignerBorderColor;
  }

  if (
    schemeId === "black_white" ||
    schemeId === "greyscale" ||
    schemeId === "inverse_greyscale"
  ) {
    return defaultBorderColor;
  }

  var scheme = mapColorSchemes[schemeId];
  if (!scheme || !scheme.preview || scheme.preview.length === 0) {
    return defaultBorderColor;
  }

  var compartmentColor =
    scheme.values && scheme.values.compartment
      ? scheme.values.compartment
      : "#ffffff";
  var candidateColors = scheme.preview.slice();

  if (scheme.values) {
    for (var nodeClass in scheme.values) {
      candidateColors.push(scheme.values[nodeClass]);
    }
  }

  candidateColors = candidateColors.filter(function(color, index) {
    return color && candidateColors.indexOf(color) === index;
  });

  var compartmentRgb = chroma(compartmentColor).rgb();
  var accentColor = candidateColors[0];
  var accentDistance = 0;

  for (var i = 0; i < candidateColors.length; i++) {
    var candidateRgb = chroma(candidateColors[i]).rgb();
    var distance =
      Math.pow(candidateRgb[0] - compartmentRgb[0], 2) +
      Math.pow(candidateRgb[1] - compartmentRgb[1], 2) +
      Math.pow(candidateRgb[2] - compartmentRgb[2], 2);

    if (distance > accentDistance) {
      accentDistance = distance;
      accentColor = candidateColors[i];
    }
  }

  if (accentDistance === 0) {
    return defaultBorderColor;
  }

  return chroma.mix(compartmentColor, accentColor, 0.45).hex();
};

// go through eles, mapping the id of these elements to values that were mapped to their data().class
// classMap is of the form: {ele.data().class: value}
// return object of the form: {ele.id: value}
appUtilities.mapEleClassToId = function (eles, classMap) {
  result = {};
  for (var i = 0; i < eles.length; i++) {
    ele = eles[i];
    result[ele.id()] = classMap[ele.data().class];
  }
  return result;
};

// go through eles, mapping the id of these elements to URL's that were mapped to their data().class color.
// this function can only be used with gradient and 3D type color schemes since, solid color schemes does
// not have a default background image.
// classMap is of the form: {ele.data().class: value}
// return object of the form: {ele.id: value}
appUtilities.mapEleClassToBackgroundImage = function (
  eles,
  classMap,
  scheme_type
) {
  result = {};
  if (scheme_type == "gradient") {
    for (var i = 0; i < eles.length; i++) {
      ele = eles[i];
      result[ele.id()] = colorCodeToGradientImage[classMap[ele.data().class]];
    }
  } else if (scheme_type == "3D") {
    for (var i = 0; i < eles.length; i++) {
      ele = eles[i];
      result[ele.id()] = colorCodeTo3DImage[classMap[ele.data().class]];
    }
  }
  return result;
};

appUtilities.mapBgImgCoverToEle = function () {
  result = {};
  for (var i = 0; i < eles.length; i++) {
    ele = eles[i];
    result[ele.id()] = classMap[ele.data().class];
  }
  return result;
};

// use this function to change the global style of the map by applying the current color scheme
appUtilities.applyMapColorScheme = function (
  newColorScheme,
  scheme_type,
  self,
  _cy
) {
  var actions = appUtilities.getActionsToApplyMapColorScheme(
    newColorScheme,
    scheme_type,
    self,
    _cy
  );
  var cy = _cy || appUtilities.getActiveCy();
  cy.undoRedo().do("batch", actions);
};

// get the actions required to change the global style of the map by applying the current color scheme
appUtilities.getActionsToApplyMapColorScheme = function (
  newColorScheme,
  scheme_type,
  self,
  _cy
) {
  // if _cy param is set use it else use the recently active cy instance
  var cy = _cy || appUtilities.getActiveCy();
  var eles = cy.nodes();

  var mapIdToValue = function (eles, value) {
    result = {};
    for (var i = 0; i < eles.length; i++) {
      ele = eles[i];
      result[ele.id()] = value;
    }
    return result;
  };

  if (scheme_type == "solid") {
    var idMap = appUtilities.mapEleClassToId(
      eles,
      mapColorSchemes[newColorScheme]["values"]
    );
    var collapsedChildren = cy
      .expandCollapse("get")
      .getAllCollapsedChildrenRecursively()
      .filter("node");
    var collapsedIdMap = appUtilities.mapEleClassToId(
      collapsedChildren,
      mapColorSchemes[newColorScheme]["values"]
    );
    var chiseInstance = appUtilities.getActiveChiseInstance();

    var actions = [];

    // first clear the background images of already present elements
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-image",
        valueMap: mapIdToValue(eles, ""),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-fit",
        valueMap: mapIdToValue(eles, ""),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-position-x",
        valueMap: mapIdToValue(eles, ""),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-position-y",
        valueMap: mapIdToValue(eles, ""),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-width",
        valueMap: mapIdToValue(eles, ""),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-height",
        valueMap: mapIdToValue(eles, ""),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-image-opacity",
        valueMap: mapIdToValue(eles, ""),
      },
    });

    // edit style of the current map elements, in solid scheme just change background-color
    actions.push({
      name: "changeData",
      param: { eles: eles, name: "background-color", valueMap: idMap },
    });

    // Render scheme-compatible border colors for compartment nodes.
    var compartmentEles = eles.filter(function(ele) {
      return ele.data && ele.data("class") === "compartment";
    });
    if (compartmentEles.length > 0) {
      actions.push({
        name: "changeData",
        param: {
          eles: compartmentEles,
          name: "border-color",
          valueMap: mapIdToValue(
            compartmentEles,
            appUtilities.getCompartmentBorderColorForScheme(newColorScheme)
          ),
        },
      });
    }

    // collapsed nodes' style should also be changed, special edge case
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-color",
        valueMap: collapsedIdMap,
      },
    });

    // if background-image isn't deleted from css, it is shown as soon as the node is expanded until the end of animation
    actions.push({
      name: "changeCss",
      param: {
        eles: collapsedChildren,
        name: "background-image",
        valueMap: "",
      },
    });

    actions.push({
      name: "refreshColorSchemeMenu",
      param: { value: newColorScheme, self: self, scheme_type: scheme_type },
    });

    // first clear the background images of already present collapsed elements
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-image",
        valueMap: mapIdToValue(collapsedChildren, ""),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-fit",
        valueMap: mapIdToValue(collapsedChildren, ""),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-position-x",
        valueMap: mapIdToValue(collapsedChildren, ""),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-position-y",
        valueMap: mapIdToValue(collapsedChildren, ""),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-width",
        valueMap: mapIdToValue(collapsedChildren, ""),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-height",
        valueMap: mapIdToValue(collapsedChildren, ""),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-image-opacity",
        valueMap: mapIdToValue(collapsedChildren, ""),
      },
    });

    // set to be the default as well
    for (var nodeClass in mapColorSchemes[newColorScheme]["values"]) {
      classBgColor = mapColorSchemes[newColorScheme]["values"][nodeClass];
      // nodeClass may not be defined in the defaultProperties (for edges, for example)
      if (nodeClass in chiseInstance.elementUtilities.getDefaultProperties()) {
        actions.push({
          name: "setDefaultProperty",
          param: {
            class: nodeClass,
            name: "background-color",
            value: classBgColor,
          },
        });

        if (nodeClass === "compartment") {
          actions.push({
            name: "setDefaultProperty",
            param: {
              class: nodeClass,
              name: "border-color",
              value: appUtilities.getCompartmentBorderColorForScheme(
                newColorScheme
              ),
            },
          });
        }
        actions.push({
          name: "setDefaultProperty",
          param: { class: nodeClass, name: "background-fit", value: "" },
        });
        actions.push({
          name: "setDefaultProperty",
          param: { class: nodeClass, name: "background-position-x", value: "" },
        });
        actions.push({
          name: "setDefaultProperty",
          param: { class: nodeClass, name: "background-position-y", value: "" },
        });
        actions.push({
          name: "setDefaultProperty",
          param: { class: nodeClass, name: "background-image", value: "" },
        });
        actions.push({
          name: "setDefaultProperty",
          param: { class: nodeClass, name: "background-width", value: "" },
        });
        actions.push({
          name: "setDefaultProperty",
          param: { class: nodeClass, name: "background-height", value: "" },
        });
        actions.push({
          name: "setDefaultProperty",
          param: {
            class: nodeClass,
            name: "background-image-opacity",
            value: "",
          },
        });
      }
    }
  }

  // no need to handle 3D and Gradient color schemes separately
  else {
    var colorIDMap = appUtilities.mapEleClassToId(
      eles,
      mapColorSchemes[newColorScheme]["values"]
    );
    var backgroundImgMap = appUtilities.mapEleClassToBackgroundImage(
      eles,
      mapColorSchemes[newColorScheme]["values"],
      scheme_type
    );
    var collapsedChildren = cy
      .expandCollapse("get")
      .getAllCollapsedChildrenRecursively()
      .filter("node");
    var collapsedColorIDMap = appUtilities.mapEleClassToId(
      collapsedChildren,
      mapColorSchemes[newColorScheme]["values"]
    );
    var collapsedBackgroundImgMap = appUtilities.mapEleClassToBackgroundImage(
      collapsedChildren,
      mapColorSchemes[newColorScheme]["values"],
      scheme_type
    );
    var chiseInstance = appUtilities.getActiveChiseInstance();

    //utility functions to set background image Properties
    var mapCovertoBgFit = function (eles) {
      result = {};
      for (var i = 0; i < eles.length; i++) {
        ele = eles[i];
        result[ele.id()] = "none";
      }
      return result;
    };

    var mapPercentToPosition = function (eles, percent) {
      result = {};
      for (var i = 0; i < eles.length; i++) {
        ele = eles[i];
        result[ele.id()] = percent + "%";
      }
      return result;
    };

    var actions = [];

    // edit style of the current map elements
    // change background color of the current map elements to #ffffff
    actions.push({
      name: "changeData",
      param: { eles: eles, name: "background-color", valueMap: colorIDMap },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-image",
        valueMap: backgroundImgMap,
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-fit",
        valueMap: mapCovertoBgFit(eles),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-position-x",
        valueMap: mapPercentToPosition(eles, 50),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-position-y",
        valueMap: mapPercentToPosition(eles, 50),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-width",
        valueMap: mapPercentToPosition(eles, 100),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-height",
        valueMap: mapPercentToPosition(eles, 100),
      },
    });
    actions.push({
      name: "changeData",
      param: {
        eles: eles,
        name: "background-image-opacity",
        valueMap: mapIdToValue(eles, "1"),
      },
    });

    // Render scheme-compatible border colors for compartment nodes.
    var compartmentEles = eles.filter(function(ele) {
      return ele.data && ele.data("class") === "compartment";
    });
    if (compartmentEles.length > 0) {
      actions.push({
        name: "changeData",
        param: {
          eles: compartmentEles,
          name: "border-color",
          valueMap: mapIdToValue(
            compartmentEles,
            appUtilities.getCompartmentBorderColorForScheme(newColorScheme)
          ),
        },
      });
    }

    // collapsed nodes' style should also be changed, special edge case
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-color",
        valueMap: collapsedColorIDMap,
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-image",
        valueMap: collapsedBackgroundImgMap,
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-fit",
        valueMap: mapCovertoBgFit(collapsedChildren),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-position-x",
        valueMap: mapPercentToPosition(collapsedChildren, 50),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-position-y",
        valueMap: mapPercentToPosition(collapsedChildren, 50),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-width",
        valueMap: mapPercentToPosition(collapsedChildren, 100),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-height",
        valueMap: mapPercentToPosition(collapsedChildren, 100),
      },
    });
    actions.push({
      name: "changeDataDirty",
      param: {
        eles: collapsedChildren,
        name: "background-image-opacity",
        valueMap: mapIdToValue(eles, "1"),
      },
    });
    // if background-image isn't brought back into css, it isn't shown as soon as the node is expanded until the end of animation
    // the reason of for loop is that changeCss function cannot find collapsed nodes if valueMap is an object, but it works if it is a string
    for (var i = 0; i < collapsedChildren.length; i++) {
      actions.push({
        name: "changeCss",
        param: {
          eles: collapsedChildren[i],
          name: "background-image",
          valueMap: collapsedBackgroundImgMap[collapsedChildren[i].id()],
        },
      });
    }

    actions.push({
      name: "refreshColorSchemeMenu",
      param: { value: newColorScheme, self: self, scheme_type: scheme_type },
    });

    // set to be the default as well
    for (var nodeClass in mapColorSchemes[newColorScheme]["values"]) {
      classBgColor = mapColorSchemes[newColorScheme]["values"][nodeClass];
      classBgImg =
        scheme_type == "gradient"
          ? colorCodeToGradientImage[
              mapColorSchemes[newColorScheme]["values"][nodeClass]
            ]
          : colorCodeTo3DImage[
              mapColorSchemes[newColorScheme]["values"][nodeClass]
            ];

      
      // nodeClass may not be defined in the defaultProperties (for edges, for example)
      if (nodeClass in chiseInstance.elementUtilities.getDefaultProperties()) {
        actions.push({
          name: "setDefaultProperty",
          param: {
            class: nodeClass,
            name: "background-color",
            value: classBgColor,
          },
        });
        actions.push({
          name: "setDefaultProperty",
          param: { class: nodeClass, name: "background-fit", value: "cover" },
        });
        actions.push({
          name: "setDefaultProperty",
          param: {
            class: nodeClass,
            name: "background-position-x",
            value: "50%",
          },
        });
        actions.push({
          name: "setDefaultProperty",
          param: {
            class: nodeClass,
            name: "background-position-y",
            value: "50%",
          },
        });
        actions.push({
          name: "setDefaultProperty",
          param: {
            class: nodeClass,
            name: "background-image",
            value: classBgImg,
          },
        });
        actions.push({
          name: "setDefaultProperty",
          param: { class: nodeClass, name: "background-width", value: "100%" },
        });
        actions.push({
          name: "setDefaultProperty",
          param: { class: nodeClass, name: "background-height", value: "100%" },
        });
        actions.push({
          name: "setDefaultProperty",
          param: {
            class: nodeClass,
            name: "background-image-opacity",
            value: "1",
          },
        });

        if (nodeClass === "compartment") {
          actions.push({
            name: "setDefaultProperty",
            param: {
              class: nodeClass,
              name: "border-color",
              value: appUtilities.getCompartmentBorderColorForScheme(
                newColorScheme
              ),
            },
          });
        }
      }
    }
  }

  return actions;
};

// the 3 following functions are related to the handling of the dynamic image
// used during drag and drop of palette nodes
appUtilities.dragImageMouseMoveHandler = function (e) {
  $("#drag-image").css({ left: e.pageX, top: e.pageY });
};

// get drag image for the given html value
// html value corresponds to sbgnclass where space char is
// replaced by '-' char
appUtilities.getDragImagePath = function (htmlValue) {
  var imgNameMap = {
    "SIF-macromolecule": "macromolecule",
    "SIF-simple-chemical": "simple-chemical",
  };

  var imgName = imgNameMap[htmlValue] || htmlValue;
  var imgPath = "app/img/nodes/" + imgName + ".svg";

  return imgPath;
};

appUtilities.addDragImage = function (imgPath, width, height) {
  // see: http://stackoverflow.com/questions/38838508/make-a-dynamic-image-follow-mouse
  $(document.body).append(
    '<img id="drag-image" src="' +
      imgPath +
      '" style="position: absolute;' +
      "width:" +
      width +
      "; height:" +
      height +
      '; left: -100px; top: -100px;" >'
  );
  $(document).on("mousemove", appUtilities.dragImageMouseMoveHandler);
};

appUtilities.removeDragImage = function () {
  $("#drag-image").remove();
  $(document).off("mousemove", appUtilities.dragImageMouseMoveHandler);
};

appUtilities.getAllStyles = function (_cy, _nodes, _edges) {
  // use _cy param if it is set else use the recently active cy instance
  var cy = _cy || appUtilities.getActiveCy();
  var elementUtilities = this.getChiseInstance(cy).elementUtilities;
  var nodes = _nodes || cy.nodes();
  var edges = _edges || cy.edges();

  var collapsedChildren =
    elementUtilities.getAllCollapsedChildrenRecursively(nodes);
  var collapsedChildrenNodes = collapsedChildren.filter("node");
  var allNodes = nodes.union(collapsedChildrenNodes);
  var collapsedChildrenEdges = collapsedChildren.filter("edge");
  var allEdges = edges.union(collapsedChildrenEdges);

  // first get all used colors and background images, then deal with them and keep reference to them
  var colorUsed = appUtilities.getColorsFromElements(nodes, edges);
  var imagesUsed = appUtilities.getImagesFromElements(nodes);

  var nodePropertiesToXml = {
    "background-color": "fill",
    "border-color": "stroke",
    "border-width": "strokeWidth",
    "font-size": "fontSize",
    "font-weight": "fontWeight",
    "font-style": "fontStyle",
    "font-family": "fontFamily",
    color: "fontColor",
    "background-image": "backgroundImage",
    "background-fit": "backgroundFit",
    "background-position-x": "backgroundPosX",
    "background-position-y": "backgroundPosY",
    "background-height": "backgroundHeight",
    "background-width": "backgroundWidth",
    "background-image-opacity": "backgroundImageOpacity",
    "background-opacity": "backgroundOpacity",
  };
  var edgePropertiesToXml = {
    "line-color": "stroke",
    width: "strokeWidth",
  };
  var infoboxPropertiesToXml = {
    "background-color": "fill",
    "border-color": "stroke",
    "border-width": "strokeWidth",
    "font-size": "fontSize",
    "font-weight": "fontWeight",
    "font-style": "fontStyle",
    "font-family": "fontFamily",
    "font-color": "fontColor",
    "shape-name": "shapeName",
  };

  function getInfoboxStyle(infobox, propName) {
    return infobox.style && infobox.style[propName];
  }

  function getElementData(ele, propName) {
    return ele.data(propName);
  }

  function getStyleHash(member, properties, _getFcn) {
    var getFcn = _getFcn || getElementData;
    var hash = "";
    for (var cssProp in properties) {
      if (getFcn(member, cssProp)) {
        if (cssProp === "background-image") {
          var imgs = appUtilities.getValidImages(member);
          hash += appUtilities.getValidImageIDs(imgs, imagesUsed);
        } else hash += getFcn(member, cssProp).toString();
      } else {
        hash += "";
      }
    }
    return hash;
  }

  function getStyleProperties(member, properties, _getFcn) {
    getFcn = _getFcn || getElementData;
    var props = {};
    for (var cssProp in properties) {
      if (
        getFcn(member, cssProp) !== undefined ||
        getFcn(member, cssProp) !== null
      ) {
        //if it is a color property, replace it with corresponding id
        if (
          cssProp == "background-color" ||
          cssProp == "border-color" ||
          cssProp == "line-color"
        ) {
          var validColor = appUtilities.getValidColor(member, cssProp, getFcn);
          var colorID = colorUsed[validColor];
          props[properties[cssProp]] = colorID;
        }
        //if it is background image property, replace it with corresponding id
        else if (cssProp == "background-image") {
          var imgs = appUtilities.getValidImages(member);
          props[properties[cssProp]] = appUtilities.getValidImageIDs(
            imgs,
            imagesUsed
          );
        } else {
          props[properties[cssProp]] = getFcn(member, cssProp);
        }
      }
    }
    return props;
  }

  var styles = {}; // list of styleKey pointing to a list of properties and a list of elements
  function populateStyleStructure(list, propertiesToXml, type) {
    function getKeyPrefix(type) {
      return type;
    }

    var getFcn = type === "infobox" ? getInfoboxStyle : undefined;

    for (var i = 0; i < list.length; i++) {
      // a member is either an element or infobox
      var member = list[i];
      var styleKey =
        getKeyPrefix(type) + getStyleHash(member, propertiesToXml, getFcn);
      if (!styles.hasOwnProperty(styleKey)) {
        // new style encountered, init this new style
        var properties = getStyleProperties(member, propertiesToXml, getFcn);
        styles[styleKey] = {
          idList: [],
          properties: properties,
        };
      }
      var currentMemberStyle = styles[styleKey];
      var id = type === "infobox" ? member.id : member.data("id");
      // add current node id to this style
      currentMemberStyle.idList.push(id);

      if (type === "node") {
        var infoboxes = member.data("statesandinfos");
        populateStyleStructure(infoboxes, infoboxPropertiesToXml, "infobox");
      }
    }
  }

  populateStyleStructure(allNodes, nodePropertiesToXml, "node");
  populateStyleStructure(allEdges, edgePropertiesToXml, "edge");

  var containerBgColor = $(cy.container()).css("background-color");
  if (containerBgColor == "transparent") {
    containerBgColor = "#ffffff";
  } else {
    containerBgColor = getXmlValidColor(containerBgColor);
  }

  return {
    colors: colorUsed,
    images: imagesUsed,
    background: containerBgColor,
    styles: styles,
  };
};

// accepts short or long hex or rgb color, return sbgnml compliant color value (= long hex)
// can optionnally convert opacity value and return a 8 characer hex color
function getXmlValidColor(color, opacity) {
  var finalColor = chroma(color).hex();
  if (typeof opacity === "undefined") {
    return finalColor;
  } else {
    // append opacity as hex
    // see http://stackoverflow.com/questions/2877322/convert-opacity-to-hex-in-javascript
    return finalColor + Math.floor(opacity * 255).toString(16);
  }
}

appUtilities.getValidColor = function (member, colorProperty, _getFcn) {
  function getElementData(ele, propName) {
    return ele.data(propName);
  }

  var getFcn = _getFcn || getElementData;
  if (getFcn(member, colorProperty)) {
    if (colorProperty == "background-color") {
      // special case, take in count the opacity
      if (getFcn(member, "background-opacity")) {
        return getXmlValidColor(
          getFcn(member, "background-color"),
          getFcn(member, "background-opacity")
        );
      } else {
        return getXmlValidColor(getFcn(member, "background-color"));
      }
    } else {
      // general case
      return getXmlValidColor(getFcn(member, colorProperty));
    }
  } else {
    // element don't have that property
    return undefined;
  }
};

appUtilities.getValidImages = function (ele) {
  if (ele.isNode() && ele.data("background-image")) {
    return ele.data("background-image").split(" ");
  } else {
    // element don't have that property
    return undefined;
  }
};

appUtilities.getValidImageIDs = function (imgs, imagesUsed) {
  if (imgs && imagesUsed && imgs.length > 0) {
    var ids = [];
    imgs.forEach(function (img) {
      ids.push(imagesUsed[img]);
    });
    return ids.join(" ");
  } else {
    return undefined;
  }
};

/*
  returns: {
    xmlValid: id
  }
*/
appUtilities.getColorsFromElements = function (nodes, edges) {
  var colorHash = {};
  var colorID = 0;

  var nodePropNames = ["background-color", "border-color"];
  var edgePropNames = ["line-color"];
  var infoboxPropNames = ["background-color", "border-color"];
  var infoboxGetFcn = function (infobox, propName) {
    return infobox && infobox.style && infobox.style[propName];
  };

  nodes.forEach(function (n) {
    processMember(n, nodePropNames);
    var infoboxes = n.data("statesandinfos");
    infoboxes.forEach(function (i) {
      processMember(i, infoboxPropNames, infoboxGetFcn);
    });
  });

  edges.forEach(function (e) {
    processMember(e, edgePropNames);
  });

  function processMember(m, propNames, getFcn) {
    propNames.forEach(function (propName) {
      var validColor = appUtilities.getValidColor(m, propName, getFcn);
      if (!colorHash[validColor]) {
        colorID++;
        colorHash[validColor] = "color_" + colorID;
      }
    });
  }

  return colorHash;
};

appUtilities.getImagesFromElements = function (nodes) {
  var imageHash = {};
  var imageID = 0;
  for (var i = 0; i < nodes.length; i++) {
    var node = nodes[i];
    var validImages = appUtilities.getValidImages(node);
    if (!validImages) continue;
    validImages.forEach(function (img) {
      if (!imageHash[img]) {
        imageID++;
        imageHash[img] = "image_" + imageID;
      }
    });
  }

  return imageHash;
};

/**
 * updates current general properties and refreshes map
 * @mapProperties : a set of properties as object
 */
appUtilities.setMapProperties = function (mapProperties, _chiseInstance) {
  // use _chiseInstance param if it is set else use the recently active chise instance
  var chiseInstance = _chiseInstance || appUtilities.getActiveChiseInstance();

  // use associated cy instance
  var cy = chiseInstance.getCy();

  // get current general properties for cy
  var currentGeneralProperties = appUtilities.getScratch(
    cy,
    "currentGeneralProperties"
  );

  for (property in mapProperties) {
    var value = mapProperties[property];
    // convert strings to correct appropriate types
    if (value == "true" || value == "false")
      // if boolean
      currentGeneralProperties[property] = value == "true";
    else if (Number(value))
      // if number
      currentGeneralProperties[property] = Number(value);
    // if string
    else currentGeneralProperties[property] = value;
  }
  // refresh map with new settings
  chiseInstance.setShowComplexName(currentGeneralProperties.showComplexName);

  var sbgnvizInstance = this.getActiveSbgnvizInstance()

  if (sbgnvizInstance) {
    sbgnvizInstance.setCalculateBoundaryPadding(
      currentGeneralProperties.calculateBoundaryPadding
    );
  }

  chiseInstance.refreshPaddings(); // Refresh/recalculate paddings

  cy.edges().css("arrow-scale", currentGeneralProperties.arrowScale);

  //setMapProperties function is called in sbgnvizLoadFileEnd sbgnvizLoadSampleEnd
  //event handler

  if (
    "highlightColor" in mapProperties &&
    "extraHighlightThickness" in mapProperties
  ) {
    var viewUtilities = cy.viewUtilities("get");
    var highlightColor = currentGeneralProperties.highlightColor[0];
    var extraHighlightThickness =
      currentGeneralProperties.extraHighlightThickness;

    viewUtilities.changeHighlightStyle(
      0,
      {
        "overlay-color": highlightColor,
        "overlay-opacity": 0.4,
        "overlay-padding": 3 + extraHighlightThickness,
      },
      {
        "overlay-color": highlightColor,
        "overlay-opacity": 0.4,
        "overlay-padding": 3 + extraHighlightThickness / 2.0,
      }
    );
  }

  if (currentGeneralProperties.enablePorts) {
    chiseInstance.enablePorts();
  } else {
    chiseInstance.disablePorts();
  }

  var topologyGrouping = chiseInstance.sifTopologyGrouping;
  if (currentGeneralProperties.enableSIFTopologyGrouping) {
    topologyGrouping.apply();
  } else {
    topologyGrouping.unapply();
  }

  if (currentGeneralProperties.allowCompoundNodeResize) {
    chiseInstance.considerCompoundSizes();
  } else {
    chiseInstance.omitCompoundSizes();
  }

  // reset 'currentGeneralProperties' on scratchpad of cy
  appUtilities.setScratch(
    cy,
    "currentGeneralProperties",
    currentGeneralProperties
  );

  // use the panel id as the network key
  var networkKey = cy.container().id;

  // update the network tab description as the map name is just changed
  appUtilities.updateNetworkTabDesc(networkKey);
};

// filter the map properties of given object
appUtilities.filterMapProperties = function (obj) {
  var mapProps = {};

  for (var prop in obj) {
    if (chise.validMapProperties[prop]) {
      mapProps[prop] = obj[prop];
    }
  }

  return mapProps;
};
appUtilities.filterMapTypeProperty = function (obj) {
  return obj.sbmlMap;
};

appUtilities.launchWithModelFile = function () {
  var paramObj = getQueryParameters();
  var url_path = paramObj.url;
  var uri_path = paramObj.uri;

  var chiseInstance = appUtilities.getActiveChiseInstance();
  var cyInstance = chiseInstance.getCy();

  // attach url params to the object to be used on sbgnvizLoadFileEnd event
  // it will be cleared immediately after usage
  if (url_path || uri_path) {
    appUtilities.setScratch(cyInstance, "urlParams", paramObj);
  } else {
    appUtilities.setScratch(cyInstance, "urlParams", undefined);
  }

  var promptInvalidURIWarning = this.promptInvalidURIWarning;
  var promptInvalidURLWarning = this.promptInvalidURLWarning;

  if (url_path != undefined)
    loadFromURL(url_path, chiseInstance, promptInvalidURLWarning);
  else if (uri_path != undefined)
    loadFromURI(uri_path, chiseInstance, promptInvalidURIWarning);
  else tutorial.introduction(true);

  function loadFromURL(filepath, chiseInstance, promptInvalidURLWarning) {
    chiseInstance.startSpinner("paths-byURL-spinner");

    var loadCallbackSBGNMLValidity = function (text) {
      $.ajax({
        type: "post",
        url: "/utilities/validateSBGNML",
        data: { sbgnml: text },
        success: function (data) {
          if (data.length == 0) {
            console.log("Xsd validation OK");
          } else {
            console.error("Xsd validation failed. Errors:", data);
          }
        },
        error: function (req, status, err) {
          console.error("Error during file validation", status, err);
        },
      });
    };

    var loadCallbackInvalidityWarning = function () {
      promptInvalidURLWarning.render();
      chiseInstance.endSpinner("paths-byURL-spinner");
    };

    if (filepath == undefined) {
      loadCallbackInvalidityWarning();
      return;
    }

    var filename = filepath.split("/");
    if (filename.length > 0) filename = filename[filename.length - 1];
    else filename = "remote";

    var fileExtension = filename.split(".");
    if (fileExtension.length > 0 && filename.indexOf(".") > -1)
      fileExtension = fileExtension[fileExtension.length - 1];
    else fileExtension = "txt";

    $.ajax({
      type: "get",
      url: "/utilities/testURL",
      data: { url: filepath },
      success: async function (data) {
        // here we can get 404 as well, for example, so there are still error cases to handle

        var dataSize = data.response.body.length;
        if (dataSize > 250000 && (fileExtension === "sbml" || fileExtension === "xml")) {
          chiseInstance.showSpinnerText("paths-byURL-spinner");
        }

        if (!data.error && data.response.statusCode == 200 && data.response.body) {
          $(document).trigger("sbgnvizLoadFromURL", [filename, cyInstance]);
          const fileContents = data.response.body;
          const file = new File([fileContents], filename, {
            type: "text/" + fileExtension,
            lastModified: Date.now(),
          });
          var loadCallbackAnnotationLayers = function(annotationLayersData) {
            if (annotationLayersData && window.annotationLayers) {
              window.annotationLayers.loadAnnotationLayersData(annotationLayersData);
            } else if (window.annotationLayers) {
              window.annotationLayers.resetAnnotationLayers();
            }
          };

          appUtilities.processFileInput(file, fileExtension, chiseInstance, cyInstance, paramObj, fileContents, promptInvalidURLWarning, "url", loadCallbackSBGNMLValidity, loadCallbackAnnotationLayers);
          chiseInstance.endSpinner("paths-byURL-spinner");
        } else {
          loadCallbackInvalidityWarning();
        }
      },
      error: function (xhr, options, err) {
        loadCallbackInvalidityWarning();
      },
    });
  }

  function loadFromURI(uri, chiseInstance, promptInvalidURIWarning) {
    var queryURL =
      "http://www.pathwaycommons.org/pc2/get?uri=" + uri + "&format=SBGN";

    var filename = uri + ".nwt";
    var cyInstance = chiseInstance.getCy();

    chiseInstance.startSpinner("paths-byURI-spinner");

    var currentLayoutProperties = appUtilities.getScratch(
      cyInstance,
      "currentLayoutProperties"
    );

    $.ajax({
      type: "get",
      url: "/utilities/testURL",
      data: { url: queryURL },
      success: function (data) {
        // here we can get 404 as well, for example, so there are still error cases to handle
        if (data.response.statusCode == 200 && data.response.body) {
          var xml = $.parseXML(data.response.body);
          $(document).trigger("sbgnvizLoadFile", [filename, cyInstance]);
          $(document).trigger("sbgnvizLoadFromURI", [filename, cyInstance]);
          chiseInstance.updateGraph(
            chiseInstance.convertSbgnmlToJson(xml, paramObj),
            undefined,
            currentLayoutProperties
          );
          chiseInstance.endSpinner("paths-byURI-spinner");
          $(document).trigger("sbgnvizLoadFileEnd", [filename, cyInstance]);
        } else {
          chiseInstance.endSpinner("paths-byURI-spinner");
          promptInvalidURIWarning.render();
        }
      },
      error: function (xhr, options, err) {
        chiseInstance.endSpinner("paths-byURI-spinner");
        promptInvalidURIWarning.render();
      },
    });
  }

  // returns an object that contains name-value pairs of query parameters
  function getQueryParameters(url) {
    if (!url) {
      url = window.location.href;
    }

    var queryParams = {};
    // Parse the query sting into an object please see:
    // https://stevenbenner.com/2010/03/javascript-regex-trick-parse-a-query-string-into-an-object/
    url.replace(
      new RegExp("([^?=&]+)(=([^&#]*))?", "g"),
      function ($0, name, $2, value) {
        if (value !== undefined) {
          var lowerCaseName = name.toLowerCase();
          // for 'uri' and 'url' parameters provide case insensitivity by converting to lower case
          if (lowerCaseName === "url" || lowerCaseName === "uri") {
            name = lowerCaseName;
          }
          queryParams[name] = value;
        }
      }
    );

    return queryParams;
  }
};

appUtilities.resetDefaultBackgroundImages = function (chiseInstance) {
  if (!chiseInstance || !chiseInstance.elementUtilities) return;
  var defaultProps = chiseInstance.elementUtilities.getDefaultProperties();
  var bgKeys = [
    "background-image",
    "background-fit",
    "background-position-x",
    "background-position-y",
    "background-width",
    "background-height"
  ];
  for (var cls in defaultProps) {
    if (!defaultProps[cls]) continue;
    bgKeys.forEach(function (key) {
      if (defaultProps[cls][key]) {
        chiseInstance.undoRedoActionFunctions.setDefaultProperty({
          class: cls,
          name: key,
          value: ""
        });
      }
    });
  }
};

appUtilities.processFileInput = function (file, fileExtension, chiseInstance, cy, paramObj, optionalFileContent, invalidityWarning, uploadMethod, loadCallbackSBGNMLValidity, loadCallbackAnnotationLayers) {
  
  chiseInstance.startSpinner("paths-byURL-spinner");

  var stopSpinner = function () {
    chiseInstance.endSpinner("paths-byURL-spinner");
  }

  var layoutBy = function () {
    appUtilities.triggerLayout(cy, true);
    stopSpinner();
  }
  
  var loadCallbackInvalidityWarning = function () {
    stopSpinner();
    invalidityWarning.render();
  }

  var errorConversion = function (data) {
    appUtilities.promptFileConversionErrorView.render();
    document.getElementById("file-conversion-error-message").innerText = "Conversion failed.";
    stopSpinner();
  }

  var isCellDesigner = false;
  if (optionalFileContent && (fileExtension === "xml" || fileExtension === "sbml")) {
    try {
      var xmlObj = chiseInstance.textToXmlObject(optionalFileContent);
      if (xmlObj && xmlObj.children.length > 0 && xmlObj.children.item(0).getAttribute("xmlns:celldesigner")) {
        isCellDesigner = true;
      }
    } catch (e) {
      console.log("XML parsing failed for content check", e);
    }
  } else if (fileExtension === "xml") {
    isCellDesigner = true;
  }

  var params, caller;

  if (fileExtension === "sif") {
    params = [file, layoutBy, loadCallbackInvalidityWarning];
    caller = chiseInstance.loadSIFFile;
  }  else if (fileExtension === "gpml") {
    appUtilities.setFileContent(file.name);
    var success = function(data) {
      var content = data.message || data; 
      chiseInstance.loadSBGNMLText(content, false, file.name, cy, paramObj);
      stopSpinner();
    };
    params = [file, success, errorConversion];
    caller = chiseInstance.loadGpml;
  } else if (isCellDesigner) {
    appUtilities.setFileContent(file.name);
    var success = function(data) {
          chiseInstance.loadSBGNMLText(data, true, file.name, cy, paramObj);
          stopSpinner();
    };
    params = [file, success, errorConversion];
    caller = chiseInstance.loadCellDesigner;
  } else if (fileExtension === 'sbml' || (!isCellDesigner && (fileExtension === 'xml' || fileExtension === 'sbml'))) {
    var sbmlProperty = appUtilities.getScratch(cy, "sbmlProperty");
    var sbgnOrSbml = sbmlProperty ? sbmlProperty.sbmlMap : false; 

    if (sbgnOrSbml) {
      var success = function(data) {
          var content = data.message || data;
          chiseInstance.loadSBMLText(content, false, file.name, cy, paramObj, layoutBy);
      };
      params = [file, success, layoutBy];
      caller = chiseInstance.loadSbmlForSBML;
    } else {
      var success = function(data) {
          var content = data.message || data;
          chiseInstance.loadSBGNMLText(content, false, file.name, cy, paramObj);
          stopSpinner();
      };
      params = [file, success, layoutBy];
      caller = chiseInstance.loadSbml;
    }
  } else {

    var nwtSuccess = function (data) {
      if (loadCallbackSBGNMLValidity) {
        loadCallbackSBGNMLValidity(data);
      }
      setTimeout(function () {
        appUtilities.restoreBoundaryNodes();
      }, 500);
    };

    params = [file, nwtSuccess, loadCallbackInvalidityWarning, paramObj, loadCallbackAnnotationLayers];
    caller = chiseInstance.loadNwtFile;
  }

  if (cy.elements().length !== 0) {
    appUtilities.promptConfirmationView.render(() => {
        setTimeout(() => {
            appUtilities.resetDefaultBackgroundImages(chiseInstance);
            caller.apply(chiseInstance, params);
        }, 150);
    }, () => {
      stopSpinner();
    });
  } else {
    appUtilities.resetDefaultBackgroundImages(chiseInstance);
    caller.apply(chiseInstance, params);
  }
};

appUtilities.navigateToOtherEnd = function (edge, mouse_rend, mouse_normal) {
  if (!edge.isEdge()) {
    return;
  }

  var cy = appUtilities.getActiveCy();
  var edge_pts = edge._private.rscratch.allpts;

  var source_node = edge.source();
  var target_node = edge.target();

  var source_position = { x: edge_pts[0], y: edge_pts[1] };
  var target_position = {
    x: edge_pts[edge_pts.length - 2],
    y: edge_pts[edge_pts.length - 1],
  };

  var source_loc =
    Math.pow(mouse_normal.x - source_position.x, 2) +
    Math.pow(mouse_normal.y - source_position.y, 2);
  var target_loc =
    Math.pow(mouse_normal.x - target_position.x, 2) +
    Math.pow(mouse_normal.y - target_position.y, 2);

  // Animation direction
  var source_to_target = source_loc < target_loc;

  // Change direction of points according to animation direction
  if (!source_to_target) {
    var new_edge_pts = [];
    for (var i = edge_pts.length - 1; i > 0; i = i - 2) {
      new_edge_pts.push(edge_pts[i - 1], edge_pts[i]);
    }
    edge_pts = new_edge_pts;
  }

  var starting_point = 0;
  var minimum;
  for (var i = 0; i < edge_pts.length - 3; i = i + 2) {
    var a_b =
      Math.pow(mouse_normal.x - edge_pts[i], 2) +
      Math.pow(mouse_normal.y - edge_pts[i + 1], 2);
    a_b = Math.sqrt(a_b);

    var b_c =
      Math.pow(mouse_normal.x - edge_pts[i + 2], 2) +
      Math.pow(mouse_normal.y - edge_pts[i + 3], 2);
    b_c = Math.sqrt(b_c);

    var a_c =
      Math.pow(edge_pts[i + 2] - edge_pts[i], 2) +
      Math.pow(edge_pts[i + 3] - edge_pts[i + 1], 2);
    a_c = Math.sqrt(a_c);

    var difference = Math.abs(a_c - a_b - b_c);

    if (minimum === undefined || minimum > difference) {
      minimum = difference;
      starting_point = i + 2;
    }
  }

  var start_node = source_to_target ? source_node : target_node;
  var s_normal = start_node.position();
  var s_rendered = start_node.renderedPosition();
  var zoom_level = cy.zoom();
  var finished = (edge_pts.length - starting_point - 1) / 2;
  start_node.select();
  // Animate for each bend point
  for (var i = starting_point; i < edge_pts.length - 1; i = i + 2) {
    // Convert normal position into rendered position
    var rend_x = (edge_pts[i] - s_normal.x) * zoom_level + s_rendered.x;
    var rend_y = (edge_pts[i + 1] - s_normal.y) * zoom_level + s_rendered.y;

    cy.animate({
      duration: 1400,
      panBy: { x: mouse_rend.x - rend_x, y: mouse_rend.y - rend_y },
      easing: "ease",
      complete: function () {
        finished--;
        if (finished <= 0)
          (source_to_target ? target_node : source_node).select();
      },
    });
  }
};

//Info-box drag handlers
appUtilities.relocationDragHandler;
appUtilities.RelocationHandler;

var relocatedNode;

//Enables info-box relocation if a node is selected
appUtilities.relocateInfoBoxes = function (node) {
  var cy = this.getActiveCy();
  this.disableInfoBoxRelocation();
  //Abort if node has no info-boxes or selected ele is not a node
  if (
    node.data("auxunitlayouts") === undefined ||
    node.data("statesandinfos").length === 0 ||
    !node.isNode()
  ) {
    this.disableInfoBoxRelocation();
    return;
  }
  cy.nodes(":selected").unselect();

  relocatedNode = node;

  //Call undo-redo relocate function
  cy.undoRedo().do("relocateInfoBoxes", { node });
};

//Checks whether a info-box is selected in a given mouse position
appUtilities.checkMouseContainsInfoBox = function (
  cy,
  unit,
  mouse_down_x,
  mouse_down_y
) {
  var box = unit.bbox;
  var instance = this.getActiveSbgnvizInstance();
  var coords = instance.classes.AuxiliaryUnit.getAbsoluteCoord(unit, cy);
  return (
    mouse_down_x >= coords.x - box.w / 2 &&
    mouse_down_x <= coords.x + box.w / 2 &&
    mouse_down_y >= coords.y - box.h / 2 &&
    mouse_down_y <= coords.y + box.h / 2
  );
};

//Enables info-box appUtilities.RelocationHandler
appUtilities.enableInfoBoxRelocation = function (node) {
  var cy = this.getActiveCy();
  //Disable box movements
  var oldColor = node.data("border-color");
  var oldWidth = node.data("border-width");
  node.data("border-color", "#d67614");
  node.data("border-width", Math.max(1, oldWidth));
  var selectedBox;
  var anchorSide;
  $(document).on(
    "mousedown",
    (appUtilities.RelocationHandler = function (event) {
      //Check whether event contained by infobox of a node
      //Lock the node so that it won't change position when
      //Info boxes are dragged
      cy.autounselectify(true);
      cy.autolock(true);
      var statesandinfos = node.data("statesandinfos");

      //Check if event is on cy canvas
      var containerPos = $(cy.container()).position();
      var containerWidth = $(cy.container()).width();
      var containerHeight = $(cy.container()).height();

      //Get mouse positions
      var mouse_down_x =
        (event.pageX - containerPos.left - cy.pan().x) / cy.zoom();
      var mouse_down_y =
        (event.pageY - containerPos.top - cy.pan().y) / cy.zoom();
      var instance = appUtilities.getActiveSbgnvizInstance();
      var oldAnchorSide; //Hold old anchor side to modify units
      for (
        var i = 0;
        i < statesandinfos.length && selectedBox === undefined;
        i++
      ) {
        if (
          appUtilities.checkMouseContainsInfoBox(
            cy,
            statesandinfos[i],
            mouse_down_x,
            mouse_down_y
          )
        ) {
          selectedBox = statesandinfos[i];
          oldAnchorSide = selectedBox.anchorSide;
          break;
        }
      }

      //If no info-box found abort
      if (selectedBox === undefined || event.which !== 1) {
        //If event is not a right left click disable relocation
        appUtilities.disableInfoBoxRelocation();
        node.data("border-color", oldColor);
        node.data("border-width", oldWidth);
        relocatedNode = undefined;
        return;
      }
      //Else If a info-box contained by event move info-box
      var instance = appUtilities.getActiveSbgnvizInstance();
      var position = node.position();
      selectedBox.style.dashed = true;
      var last_mouse_x = mouse_down_x;
      var last_mouse_y = mouse_down_y;
      var parentWidth = node.width();
      var parentHeight = node.height();
      var padding = node.padding();
      var parentX1 = position.x - parentWidth / 2 - padding;
      var parentX2 = position.x + parentWidth / 2 + padding;
      var parentY1 = position.y - parentHeight / 2 - padding;
      var parentY2 = position.y + parentHeight / 2 + padding;
      cy.on(
        "mousemove",
        (appUtilities.relocationDragHandler = function (event) {
          if (selectedBox === undefined) {
            //If selected box is undefined somehow abort
            appUtilities.disableInfoBoxRelocation();
            node.data("border-color", oldColor);
            node.data("border-width", oldWidth);
            relocatedNode = undefined;
            return;
          }
          //Clear visual cues during relocation
          cy.expandCollapse("get").clearVisualCue(node);
          var drag_x = event.position.x;
          var drag_y = event.position.y;
          var anchorSide = selectedBox.anchorSide;

          //If anchor side is top or bottom only move in x direction
          if (anchorSide === "top" || anchorSide === "bottom") {
            //Get absolute position
            var newRelativeCoords =
              instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                selectedBox,
                drag_x,
                selectedBox.bbox.y,
                cy
              );
            if (newRelativeCoords.x < 0) {
              selectedBox.bbox.x = 0;
            } else if (newRelativeCoords.x > 100) {
              //Box cannot go futher than parentBox - margin on right side
              selectedBox.bbox.x = 100;
            } else {
              //Else it is already relative
              selectedBox.bbox.x = newRelativeCoords.x;
            }
            //If box is at margin points allow it to change anchor side
            //If it on left it can pass left anchor side
            var absoluteCoords =
              instance.classes.AuxiliaryUnit.convertToAbsoluteCoord(
                selectedBox,
                selectedBox.bbox.x,
                selectedBox.bbox.y,
                cy
              ); //Get current absolute coords
            if (
              Number(absoluteCoords.x.toFixed(2)) ===
              Number(parentX1.toFixed(2))
            ) {
              //If it is on the left margin allow it to change anchor sides
              //If it is in the top and mouse moves bottom it can go left anchor
              if (last_mouse_y < drag_y && anchorSide === "top") {
                selectedBox.anchorSide = "left"; //Set new anchor side
                newRelativeCoords =
                  instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                    selectedBox,
                    parentX1,
                    parentY1,
                    cy
                  );
                selectedBox.bbox.x = newRelativeCoords.x;
                selectedBox.bbox.y = newRelativeCoords.y;
              } else if (last_mouse_y > drag_y && anchorSide === "bottom") {
                //If it is in the bottom and mouse moves up it can go left anchor side
                selectedBox.anchorSide = "left"; //Set new anchor side
                newRelativeCoords =
                  instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                    selectedBox,
                    parentX1,
                    parentY2,
                    cy
                  );
                selectedBox.bbox.x = newRelativeCoords.x;
                selectedBox.bbox.y = newRelativeCoords.y;
              }
            }
            //If it on right it can pass right anchor side
            else if (
              Number(absoluteCoords.x.toFixed(2)) ===
              Number(parentX2.toFixed(2))
            ) {
              if (last_mouse_y < drag_y && anchorSide === "top") {
                selectedBox.anchorSide = "right"; //Set new anchor side
                newRelativeCoords =
                  instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                    selectedBox,
                    parentX2,
                    parentY1,
                    cy
                  );
                selectedBox.bbox.x = newRelativeCoords.x;
                selectedBox.bbox.y = newRelativeCoords.y;
              } else if (last_mouse_y > drag_y && anchorSide === "bottom") {
                //If it is in the bottom and mouse moves up it can go left anchor side
                selectedBox.anchorSide = "right"; //Set new anchor side
                newRelativeCoords =
                  instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                    selectedBox,
                    parentX2,
                    parentY2,
                    cy
                  );
                selectedBox.bbox.x = newRelativeCoords.x;
                selectedBox.bbox.y = newRelativeCoords.y;
              }
            }
          } else {
            //If anchor side left or right only move in y direction

            //Get absolute position
            var newRelativeCoords =
              instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                selectedBox,
                selectedBox.bbox.x,
                drag_y,
                cy
              );

            if (newRelativeCoords.y < 0) {
              //Box cannot go futher than parentBox + margin on left side

              selectedBox.bbox.y = 0;
            } else if (newRelativeCoords.y > 100) {
              //Box cannot go futher than parentBox - margin on right side

              selectedBox.bbox.y = 100;
            } else {
              //Else it is already relative
              selectedBox.bbox.y = newRelativeCoords.y;
            }

            var absoluteCoords =
              instance.classes.AuxiliaryUnit.convertToAbsoluteCoord(
                selectedBox,
                selectedBox.bbox.x,
                selectedBox.bbox.y,
                cy
              );
            //Set anchor side changes
            if (
              Number(absoluteCoords.y.toFixed(2)) ===
              Number(parentY1.toFixed(2))
            ) {
              //If it is on the top margin allow it to change anchor sides
              //If it is in the top and mouse moves bottom it can go left anchor
              if (last_mouse_x < drag_x && anchorSide === "left") {
                selectedBox.anchorSide = "top"; //Set new anchor side
                newRelativeCoords =
                  instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                    selectedBox,
                    parentX1,
                    parentY1,
                    cy
                  );
                selectedBox.bbox.x = newRelativeCoords.x;
                selectedBox.bbox.y = newRelativeCoords.y;
              } else if (last_mouse_x > drag_x && anchorSide === "right") {
                //If it is in the right and mouse moves up it can go top anchor side
                selectedBox.anchorSide = "top"; //Set new anchor side
                newRelativeCoords =
                  instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                    selectedBox,
                    parentX2,
                    parentY1,
                    cy
                  );
                selectedBox.bbox.x = newRelativeCoords.x;
                selectedBox.bbox.y = newRelativeCoords.y;
              }
            }
            //If it on right it can pass right anchor side
            else if (
              Number(absoluteCoords.y.toFixed(2)) ===
              Number(parentY2.toFixed(2))
            ) {
              if (last_mouse_x < drag_x && anchorSide === "left") {
                selectedBox.anchorSide = "bottom"; //Set new anchor side
                newRelativeCoords =
                  instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                    selectedBox,
                    parentX1,
                    parentY2,
                    cy
                  );
                selectedBox.bbox.x = newRelativeCoords.x;
                selectedBox.bbox.y = newRelativeCoords.y;
              } else if (last_mouse_x > drag_x && anchorSide === "right") {
                //If it is in the bottom and mouse moves up it can go left anchor side
                selectedBox.anchorSide = "bottom"; //Set new anchor side
                newRelativeCoords =
                  instance.classes.AuxiliaryUnit.convertToRelativeCoord(
                    selectedBox,
                    parentX2,
                    parentY2,
                    cy
                  );
                selectedBox.bbox.x = newRelativeCoords.x;
                selectedBox.bbox.y = newRelativeCoords.y;
              }
            }
          }

          last_mouse_x = drag_x;
          last_mouse_y = drag_y;

          //TODO find a way to elimate this redundancy to update info-box positions
          node.data("border-width", node.data("border-width"));
        })
      );

      cy.on("mouseup", function (event) {
        appUtilities.disableInfoBoxRelocationDrag();
        if (selectedBox !== undefined && oldAnchorSide !== undefined) {
          selectedBox.style.dashed = false;
          instance.classes.AuxUnitLayout.modifyUnits(
            node,
            selectedBox,
            oldAnchorSide,
            cy
          ); //Modify aux unit layouts
          selectedBox = undefined;
          anchorSide = undefined;
          oldAnchorSide = undefined;
          cy.autolock(false);
        }
      });
    })
  );
};

appUtilities.getDefaultEmptyInfoboxObj = function (type) {
  var cy = appUtilities.getActiveCy();

  // access current general properties for active instance
  var currentGeneralProperties = appUtilities.getScratch(
    cy,
    "currentGeneralProperties"
  );

  var obj = {};
  obj.clazz = type;

  switch (type) {
    case "unit of information":
      obj.label = {
        text: "",
      };
      break;
    case "state variable":
      obj.state = {
        value: "",
        variable: "",
      };
      break;
    case "residue variable":
      obj.residue = {
        variable: "",
      };
      break;
    case "binding region":
      obj.region = {
        variable: "",
      };
      break;
  }

  return obj;
};

//Disables info-box relocation
appUtilities.disableInfoBoxRelocation = function (color) {
  var cy = this.getActiveCy();
  if (appUtilities.RelocationHandler !== undefined) {
    //Remove listerners
    $(document).off("mousedown", appUtilities.RelocationHandler);
    appUtilities.disableInfoBoxRelocationDrag();
    if (relocatedNode !== undefined) {
      relocatedNode.data("border-color", color);
      relocatedNode = undefined;
    }
    relocatedNode = undefined;
    appUtilities.RelocationHandler = undefined;
  }
  cy.autolock(false); //Make the nodes moveable again
  cy.autounselectify(false); //Make the nodes selectable
};

//Disables info-box dragging
appUtilities.disableInfoBoxRelocationDrag = function () {
  if (appUtilities.relocationDragHandler !== undefined) {
    var cy = this.getActiveCy();
    //Remove listerners
    cy.off("mousemove", appUtilities.relocationDragHandler);
    appUtilities.relocationDragHandler = undefined;
  }
};

appUtilities.modifyUnits = function (node, ele, anchorSide) {
  var cy = this.getActiveCy();
  var instance = appUtilities.getActiveSbgnvizInstance();
  instance.classes.AuxUnitLayout.modifyUnits(node, ele, anchorSide, cy); //Modify aux unit layouts
};

appUtilities.resizeNodesToContent = function (nodes) {
  var chiseInstance = appUtilities.getActiveChiseInstance();
  var cy = appUtilities.getActiveCy();
  var collection;
  if (nodes.length == 1) {
    collection = cy.collection();
    collection = collection.add(nodes[0]);
  } else {
    collection = nodes;
  }

  if (!chiseInstance.areCompoundSizesConsidered()) {
    collection = collection.difference(
      ":parent,[class*='compartment'],[class*='submap']"
    );
  }
  chiseInstance.resizeNodesToContent(collection, false);
  cy.nodeEditing("get").refreshGrapples();
  cy.expandCollapse("get").clearVisualCue();
  // To redraw expand/collapse cue after resize to content
  if (
    collection.length == 1 &&
    (collection[0].isParent() || collection[0].data("collapsedChildren")) &&
    collection[0].selected()
  ) {
    cy.$(":selected").trigger("select");
  }
};

appUtilities.restoreBoundaryNodes = function () {
  
  var activeChiseInstance = appUtilities.getActiveChiseInstance();  
  var cy = appUtilities.getActiveChiseInstance().getCy();
  var nodes = cy.nodes();

  nodes.each(function (node) {
    if (node.isNode() && node.data('boundaryParentId') && node.data('boundaryParentId').length > 0) {
      var boundartParentId = node.data('boundaryParentId');
      var boundaryParent = cy.getElementById(boundartParentId);
      if (boundaryParent.nonempty()) {
        activeChiseInstance.elementUtilities.addNodeOnBoundary(boundaryParent, node);
      }
    }
  });
}

appUtilities.transformClassInfo = function (classInfo) {
  var res = classInfo
    .replace(" multimer", "")
    .replace("active ", "")
    .replace("hypthetical ", "");
  if (res == "and" || res == "or" || res == "not" || res == "rna") {
    res = res.toUpperCase();
  } else {
    res = res.replace(/\w\S*/g, function (txt) {
      return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
    res = res.replace(" Of ", " of ");
    res = res.replace(" And ", " and ");
    res = res.replace(" Or ", " or ");
    res = res.replace(" Not ", " not ");
  }

  if (res == "Antisense Rna") {
    res = "AntiSenseRNA";
  }

  if (res == "Ba Plain") {
    res = "BA";
  } else if (res.includes("Ba ")) {
    res = "BA " + res.substr(3);
  } else if (res.includes("Sif ")) {
    res = "SIF " + res.substr(3);
  }

  return res;
};
// appUtilities.getExperimentalData = function()
// {
//   var chiseInstance = appUtilities.getActiveChiseInstance();
//   var cy = appUtilities.getActiveCy();
//   var experimentNames = chiseInstance.getGroupedDataMap();
//   //console.log(experimentNames.length());

//   return experimentNames;
// };
// appUtilities.setExperimentNames = function(files)
// {
//   console.log("experiment names in set experimentNames");

//  // currentExperimentProperties.experimentDescription = files;
//   appUtilities.experimentTabPanel.render();
// }
// appUtilities.hideExperiments = function(){
//   console.log("inapputil");
// }

// unselect all elements and then select all elements with
// sbgn class matching the given element
appUtilities.selectAllElementsOfSameType = function (ele) {
  var cy = appUtilities.getActiveCy();
  var sbgnclass = ele.data("class");
  cy.elements().unselect();
  cy.elements('[class="' + sbgnclass + '"]').select();
};

appUtilities.removeDisconnectedNodesAfterQuery = function (querySeedGenes) {
  var isAggregateNode = function (node) {
    return (
      node.data("class") == "compartment" ||
      node.data("class") == "submap" ||
      node.data("class") == "complex"
    );
  };

  var lowerCaseQuerySeedGenes = querySeedGenes.map((gene) => {
    return gene.toLowerCase();
  });

  var cy = appUtilities.getActiveCy();
  var chiseInstance = appUtilities.getActiveChiseInstance();
  var nodesToDelete = cy.collection();
  cy.nodes().forEach((node, idx) => {
    if (
      !isAggregateNode(node) &&
      node.parent().length == 0 &&
      node.connectedEdges().length == 0
    ) {
      nodesToDelete.merge(node);
    }

    if (isAggregateNode(node) && node.children().connectedEdges().length != 0) {
      node.children().forEach((node, idx) => {
        if (node.connectedEdges().length == 0 && !isAggregateNode(node)) {
          var querySeedNode = false;
          if (node.data("label")) {
            var lowerCaseNodeLabel = node.data("label").toLowerCase();
            lowerCaseQuerySeedGenes.forEach((gene) => {
              if (lowerCaseNodeLabel.indexOf(gene) >= 0) {
                querySeedNode = true;
              }
            });
          }
          if (!querySeedNode) nodesToDelete.merge(node);
        }
      });
    }
  });
  chiseInstance.deleteElesSimple(nodesToDelete);
};

appUtilities.removeDuplicateProcessesAfterQuery = function () {
  var cy = appUtilities.getActiveCy();
  var chiseInstance = appUtilities.getActiveChiseInstance();

  var appendFullNodeInformation = function (
    node,
    neighborhoodDescriptorString
  ) {
    while (node.length != 0) {
      node.forEach((node_) => {
        neighborhoodDescriptorString +=
          node_.data("label") || node_.data("class");
      });
      node = node.parent();
    }
    return neighborhoodDescriptorString;
  };

  var processes = cy.filter(
    'node[class="process"],[class="omitted process"],[class="uncertain process"],[class="association"],[class="dissociation"]'
  );
  let processMap = new Map();
  var deletion = cy.collection();
  processes.forEach((process) => {
    let collectionArray = [];
    let neighborhoodDescriptorString = "";
    var edges = process.connectedEdges();
    edges.forEach((edge) => {
      var node = edge.connectedNodes().difference(process);
      collectionArray.push(node.union(edge));
    });
    collectionArray.sort((first, second) => {
      var firstNodeLabel =
        first.filter("node").data("label") ||
        first.filter("node").data("class");
      var secondNodeLabel =
        second.filter("node").data("label") ||
        second.filter("node").data("class");
      var compare = firstNodeLabel.localeCompare(secondNodeLabel);
      if (compare != 0) return compare;
      var firstEdgeClass =
        first.filter("edge").data("label") ||
        first.filter("edge").data("class");
      var secondEdgeClass =
        second.filter("edge").data("label") ||
        second.filter("edge").data("class");
      return firstEdgeClass.localeCompare(secondEdgeClass);
    });

    collectionArray.forEach((item) => {
      neighborhoodDescriptorString = appendFullNodeInformation(
        item.filter("node"),
        neighborhoodDescriptorString
      );
      neighborhoodDescriptorString +=
        item.filter("edge").data("label") || item.filter("edge").data("class");
    });
    neighborhoodDescriptorString = appendFullNodeInformation(
      process,
      neighborhoodDescriptorString
    );
    if (processMap.has(neighborhoodDescriptorString)) {
      deletion.merge(process);
    } else {
      processMap.set(neighborhoodDescriptorString, true);
    }
  });
  chiseInstance.deleteElesSimple(deletion);
};

// When a new state variable is added to a node, synchronizes state variables across nodes with the same label and class
appUtilities.synchronizeStatesAddition = function (node) {
  const nodeLabel = node.data("label");
  const nodeClass = node.data("class");

  const nodes = cy.nodes(`[label = "${nodeLabel}"][class = "${nodeClass}"]`);
  if (nodes.empty()) return;
  
  const chiseInstance = appUtilities.getActiveChiseInstance();
  const obj = appUtilities.getDefaultEmptyInfoboxObj("state variable");
  
  chiseInstance.addStateOrInfoBox(nodes, obj);
};

// When a state variable is deleted from a node, synchronizes state variables across nodes with the same label and class
appUtilities.synchronizeStatesRemoval = function (node, i) {
  const nodeLabel = node.data("label");
  const nodeClass = node.data("class");

  const otherNodes = cy.nodes(`[label = "${nodeLabel}"][class = "${nodeClass}"]`);
  if (otherNodes.empty()) return;

  let stateIndex = 0;
  for (let idx = 0; idx < i; idx++) {
    if (node.data("statesandinfos")[idx].clazz === "state variable") {
      stateIndex++;
    }
  }

  const actionList = [];

  otherNodes.forEach(otherNode => { 
    let otherNodeStateIndex = -1;
    let otherNodeRealIndex = -1;

    for (let idx=0; idx < otherNode.data("statesandinfos").length; idx++) {
      if (otherNode.data("statesandinfos")[idx].clazz === "state variable") {
        otherNodeStateIndex++;
      }
      otherNodeRealIndex++;
      if(otherNodeStateIndex === stateIndex) break;
    }

    actionList.push({
      name: "removeStateOrInfoBox",
      param: {
        nodes: otherNode,
        locationObj: {index: otherNodeRealIndex}
      }
    });
  });

  if (actionList.length > 0) {
    cy.undoRedo().do("batch", actionList);
  }
};

// When the label of a node is changed, synchronizes state variables across nodes with the same label and class
appUtilities.synchronizeStatesNewLabel = function (node) {
  if (!(node.data("language") === "PD" || node.data("language") === "SBML")) return;
  
  const nodeLabel = node.data("label");
  const nodeClass = node.data("class");
  
  const otherNodes = cy.nodes(`[label = "${nodeLabel}"][class = "${nodeClass}"]`).not(node);
  if (otherNodes.empty()) return;

  const obj = appUtilities.getDefaultEmptyInfoboxObj("state variable");
  
  const getStateVarCount = (n) =>
    (n.data("statesandinfos") || []).filter(s => s.clazz === "state variable").length;

  const referenceNode = otherNodes[0];
  const refStateCount = getStateVarCount(referenceNode);
  const currStateCount = getStateVarCount(node);
  const diff = refStateCount - currStateCount;
  
  const actionList = [];

  if (diff > 0) {
    for (let i = 0; i < diff; i++) {
      actionList.push({
        name: "addStateOrInfoBox",
        param: {
          nodes: cy.collection([node]),
          obj: obj
        }
      });
    }
  } else if (diff < 0) {
    for (let i = 0; i < -diff; i++) {
      actionList.push({
        name: "addStateOrInfoBox",
        param: {
          nodes: otherNodes,
          obj: obj
        }
      });
    }
  }

  if (actionList.length > 0) {
    cy.undoRedo().do("batch", actionList);
  }
};

// When the label of multiple nodes is changed at the same time, synchronizes state variables across nodes with the same label and class
appUtilities.synchronizeStatesMultipleNewLabels = function (nodes) {
  const obj = appUtilities.getDefaultEmptyInfoboxObj("state variable");
  
  const getStateVarCount = (n) =>
    (n.data("statesandinfos") || []).filter(s => s.clazz === "state variable").length;
  
  const groupedNodes = {};
  
  nodes.forEach(node => {
    if (!(node.data("language") === "PD" || node.data("language") === "SBML")) return;
    
    const nodeLabel = node.data("label");
    const nodeClass = node.data("class");
    const groupKey = `${nodeLabel}|||${nodeClass}`;
    
    if (!groupedNodes[groupKey]) {
      groupedNodes[groupKey] = [];
    }
    groupedNodes[groupKey].push(node);
  });

  const actionList = [];

  Object.keys(groupedNodes).forEach(groupKey => {
    const [nodeLabel, nodeClass] = groupKey.split('|||');
    const groupNodes = groupedNodes[groupKey];
    
    const groupStateCounts = groupNodes.map(node => getStateVarCount(node));
    const maxGroupStateCount = Math.max(...groupStateCounts);
    
    groupNodes.forEach(node => {
      const currentStateCount = getStateVarCount(node);
      const diff = maxGroupStateCount - currentStateCount;
      
      if (diff > 0) {
        for (let i = 0; i < diff; i++) {
          actionList.push({
            name: "addStateOrInfoBox",
            param: {
              nodes: cy.collection([node]),
              obj: obj
            }
          });
        }
      }
    });
    
    const existingNodes = cy.nodes(`[label = "${nodeLabel}"][class = "${nodeClass}"]`)
      .filter(node => !groupNodes.some(groupNode => groupNode.id() === node.id()));
    
    if (existingNodes.length === 0) {
      return;
    }

    const existingStateCount = getStateVarCount(existingNodes[0]); 
    if (maxGroupStateCount > existingStateCount) {
      const diff = maxGroupStateCount - existingStateCount;
      for (let i = 0; i < diff; i++) {
        actionList.push({
          name: "addStateOrInfoBox",
          param: {
            nodes: existingNodes,
            obj: obj
          }
        });
      }
    } else if (maxGroupStateCount < existingStateCount) {
      const diff = existingStateCount - maxGroupStateCount;
      for (let i = 0; i < diff; i++) {
        actionList.push({
          name: "addStateOrInfoBox",
          param: {
            nodes: cy.collection(groupNodes),
            obj: obj
          }
        });
      }
    }
  });

  if (actionList.length > 0) {
    cy.undoRedo().do("batch", actionList);
  }
};

// Synchronizes state variables across nodes with the same label and class
appUtilities.synchronizeStates = function () {
  const obj = appUtilities.getDefaultEmptyInfoboxObj("state variable");
  
  const getStateVarCount = (n) =>
    (n.data("statesandinfos") || []).filter(s => s.clazz === "state variable").length;

  const groupedNodes = {};

  cy.nodes().forEach(node => {
    if (!(node.data("language") === "PD" || node.data("language") === "SBML")) return;

    const nodeLabel = node.data("label");
    const nodeClass = node.data("class");
    
    if (!nodeLabel || nodeLabel.trim() === "") return;

    const groupKey = `${nodeLabel}|||${nodeClass}`;

    if (!groupedNodes[groupKey]) {
      groupedNodes[groupKey] = [];
    }
    groupedNodes[groupKey].push(node);
  });

  const actionList = [];

  Object.keys(groupedNodes).forEach(groupKey => {
    const groupNodes = groupedNodes[groupKey];

    const groupStateCounts = groupNodes.map(node => getStateVarCount(node));
    const maxGroupStateCount = Math.max(...groupStateCounts);

    groupNodes.forEach((node, index) => {
      const currentStateCount = groupStateCounts[index];
      const diff = maxGroupStateCount - currentStateCount;

      if (diff > 0) {
        for (let i = 0; i < diff; i++) {
          actionList.push({
            name: "addStateOrInfoBox",
            param: {
              nodes: cy.collection([node]),
              obj: obj
            }
          });
        }
      }
    });
  });

  if (actionList.length > 0) {
    cy.undoRedo().do("batch", actionList);
  }
};


/**
 * Calculate bounding box for annotation items
 * @param {Array} annotationItems - Array of annotation items
 * @param {Object} cy - Cytoscape instance
 * @returns {Object|null} Bounding box or null if no items
 */
appUtilities.calculateAnnotationBoundingBox = function(annotationItems, cy) {
  if (!annotationItems || annotationItems.length === 0) {
    return null;
  }
  
  var minX = Infinity, minY = Infinity;
  var maxX = -Infinity, maxY = -Infinity;
  var hasValidItems = false;
  
  annotationItems.forEach(function(item) {
    if (item) {
      var x1, y1, x2, y2;
      
      // Handle different annotation item types
      if (item.type === 'rectangle' || item.type === 'textbox' || item.type === 'image') {
        x1 = item.x || 0;
        y1 = item.y || 0;
        x2 = x1 + (item.width || 0);
        y2 = y1 + (item.height || 0);
      } else if (item.type === 'arrow') {
        x1 = Math.min(item.startX || 0, item.endX || 0);
        y1 = Math.min(item.startY || 0, item.endY || 0);
        x2 = Math.max(item.startX || 0, item.endX || 0);
        y2 = Math.max(item.startY || 0, item.endY || 0);
      } else {
        // Skip unknown types
        return;
      }
      
      minX = Math.min(minX, x1);
      minY = Math.min(minY, y1);
      maxX = Math.max(maxX, x2);
      maxY = Math.max(maxY, y2);
      hasValidItems = true;
    }
  });
  
  if (!hasValidItems) {
    return null;
  }
  
  return {
    x1: minX,
    y1: minY,
    x2: maxX,
    y2: maxY,
    w: maxX - minX,
    h: maxY - minY
  };
}

/**
 * Override the panzoom reset functionality to include annotation items in the view
 * @param {Object} cy - Cytoscape instance
 */
appUtilities.overridePanzoomReset = function (cy) {
  setTimeout(function() {
    var $container = $(cy.container());
    var $resetButton = $container.find('.cy-panzoom-reset');
    //console.log($resetButton);
    
    if ($resetButton.length > 0) {
      //console.log('reset button found');
      $resetButton.off('mousedown');
      
      $resetButton.on('mousedown', function(e) {
        //console.log('reset button clicked');
        
        if (e.button != 0) {
          return;
        }

        //console.log('reset button clicked');
        
        // Call the actual reset function
        appUtilities.performPanzoomReset(cy);
        
        return false;
      });
      
      // console.log('Successfully overrode panzoom reset functionality');
    } else {
      // console.log('Panzoom reset button not found, retrying...');
      // Retry after a short delay
      setTimeout(function() {
        appUtilities.overridePanzoomReset(cy);
      }, 100);
    }
  }, 500);
}

// Add this function that contains the actual reset logic
appUtilities.performPanzoomReset = function (cy) {
  var visibleElements = cy.elements(':visible');
  
  // Get annotation items if annotation layers exist
  var annotationItems = [];
  if (window.annotationLayers) {
    annotationItems = window.annotationLayers.getAllAnnotationItems();
  }
  
  // Recreate the animateOnFit logic from the original panzoom options
  var currentGeneralProperties = appUtilities.getScratch(cy, 'currentGeneralProperties');
  var animateOnFit = currentGeneralProperties ? currentGeneralProperties.animateOnDrawingChanges : true;
  var fitPadding = 20; // Same as in panProps
  var fitAnimationDuration = 1000;
  
  // If no visible elements, just reset to default view
  if (visibleElements.length === 0) {
    cy.reset();
    return;
  }
  
  // If no annotation items, use the original plugin behavior
  if (annotationItems.length === 0) {
    if (animateOnFit) {
      cy.animate({
        fit: {
          eles: visibleElements,
          padding: fitPadding
        }
      }, {
        duration: fitAnimationDuration
      });
    } else {
      cy.fit(visibleElements, fitPadding);
    }
    return;
  }
  
  // Custom logic for when annotation items exist
  var graphBbox = visibleElements.boundingBox();
  
  // Calculate bounding box for annotation items
  var annotationBbox = appUtilities.calculateAnnotationBoundingBox(annotationItems, cy);
  
  // Create combined bounding box
  var combinedBbox = {
    x1: graphBbox.x1,
    y1: graphBbox.y1,
    x2: graphBbox.x2,
    y2: graphBbox.y2
  };
  
  // Extend bounding box to include annotation items
  if (annotationBbox) {
    combinedBbox.x1 = Math.min(combinedBbox.x1, annotationBbox.x1);
    combinedBbox.y1 = Math.min(combinedBbox.y1, annotationBbox.y1);
    combinedBbox.x2 = Math.max(combinedBbox.x2, annotationBbox.x2);
    combinedBbox.y2 = Math.max(combinedBbox.y2, annotationBbox.y2);
  }
  
  // Calculate the center and dimensions of the combined bounding box
  var centerX = (combinedBbox.x1 + combinedBbox.x2) / 2;
  var centerY = (combinedBbox.y1 + combinedBbox.y2) / 2;
  var width = combinedBbox.x2 - combinedBbox.x1;
  var height = combinedBbox.y2 - combinedBbox.y1;
  
  var padding = fitPadding;
  width += padding * 2;
  height += padding * 2;
  
  var cyWidth = cy.width();
  var cyHeight = cy.height();
  var zoomX = cyWidth / width;
  var zoomY = cyHeight / height;
  var zoom = Math.min(zoomX, zoomY, cy.maxZoom());
  zoom = Math.max(zoom, cy.minZoom());
  
  var panX = (cyWidth / 2) - (centerX * zoom);
  var panY = (cyHeight / 2) - (centerY * zoom);
  
  // Respect the animateOnFit setting
  if (animateOnFit) {
    cy.animate({
      zoom: zoom,
      pan: {x: panX, y: panY}
    }, {
      duration: fitAnimationDuration,
      easing: 'ease-in-out'
    });
  } else {
    // No animation, just set the viewport directly
    cy.viewport({
      zoom: zoom,
      pan: {x: panX, y: panY}
    });
  }
};

// Boosts saturation and adjusts lightness for neon effect for highlighting colors
appUtilities.makeNeonHSL = function (hex) {
  const [h, s, l] = appUtilities.hexToHsl(hex);
  
  const neonS = 100;
  const neonL = Math.max(50, Math.min(70, l * 1.2));
  
  return appUtilities.hslToHex(h, neonS, neonL);
};

// Helper function for HSL conversion
appUtilities.hexToHsl = function (hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
      h = s = 0;
  } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
  }
  return [h * 360, s * 100, l * 100];
};

// Helper function for Hex conversion
appUtilities.hslToHex = function (h, s, l) {
  h /= 360;
  s /= 100;
  l /= 100;

  const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
  };

  let r, g, b;
  if (s === 0) {
      r = g = b = l;
  } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
  }

  const toHex = (c) => {
      const hex = Math.round(c * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

// Flag to determine if the file save dialog should remember last chosen directory handle
appUtilities.rememberDirectoryToPersist = false;
appUtilities.workingDirHandle = null;

// File System Access integration for saving files with a chosen working directory
appUtilities.initializeFileSystemAccess = function () {
  const hasFsAccess = typeof window !== "undefined" && typeof window.showSaveFilePicker === "function";
  const originalSaveAs = FileSaver && FileSaver.saveAs ? FileSaver.saveAs : null;
  
  // Derive type from file extension
  function getFileTypeDescriptor(fileName) {
    var lower = (fileName || "").toLowerCase();
    if (lower.endsWith(".png")) return { description: "PNG image", accept: { "image/png": [".png"] } };
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return { description: "JPEG image", accept: { "image/jpeg": [".jpg", ".jpeg"] } };
    if (lower.endsWith(".svg")) return { description: "SVG image", accept: { "image/svg+xml": [".svg"] } };
    if (lower.endsWith(".sbgn") || lower.endsWith(".sbgnml")) return { description: "SBGN-ML", accept: { "application/xml": [".sbgn", ".sbgnml"] } };
    if (lower.endsWith(".sbml") || lower.endsWith(".xml")) return { description: "SBML/XML", accept: { "application/xml": [".sbml", ".xml"] } };
    if (lower.endsWith(".sif")) return { description: "SIF", accept: { "text/plain": [".sif"] } };
    if (lower.endsWith(".nwt") || lower.endsWith(".newt") || lower.endsWith(".newtp")) return { description: "Newt", accept: { "application/json": [".nwt", ".newt", ".newtp"] } };
    if (lower.endsWith(".gpml")) return { description: "GPML", accept: { "application/xml": [".gpml"] } };
    if (lower.endsWith(".json")) return { description: "JSON", accept: { "application/json": [".json"] } };
    if (lower.endsWith(".txt")) return { description: "Text", accept: { "text/plain": [".txt"] } };
    return null;
  }

  async function writeBlobToHandle(fileHandle, blob) {
    var writable = await fileHandle.createWritable();
    try {
      await writable.write(blob);
    } finally {
      await writable.close();
    }
  }

  if (hasFsAccess && originalSaveAs) {
    FileSaver.saveAs = async function (data, fileName) {
      try {
        var blob = null;
        if (data instanceof Blob) {
          blob = data;
        } else if (typeof data === "string") {
          try {
            var res = await fetch(data, { mode: "cors" });
            if (res.ok) {
              blob = await res.blob();
            }
          } catch (e) {}
          if (!blob) {
            blob = new Blob([data]);
          }
        } else {
          try {
            blob = new Blob([data]);
          } catch (e) {
            return originalSaveAs.apply(this, arguments);
          }
        }

        var typeDesc = getFileTypeDescriptor(fileName);
        var pickerOpts = {
          suggestedName: fileName || "untitled",
          startIn: appUtilities.rememberDirectoryToPersist && appUtilities.workingDirHandle ? appUtilities.workingDirHandle : "downloads"
        };  
        if (typeDesc) pickerOpts.types = [typeDesc];
        
        const fileHandle = await window.showSaveFilePicker(pickerOpts);
        if (appUtilities.rememberDirectoryToPersist) {
          appUtilities.workingDirHandle = fileHandle
        };

        await writeBlobToHandle(fileHandle, blob);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        return originalSaveAs.apply(this, arguments);
      }
    };
  }
}; appUtilities.initializeFileSystemAccess();

// Sets whether the app should remember the last chosen directory
appUtilities.setRememberDirectoryToPersist = function (state) {
  appUtilities.rememberDirectoryToPersist = state;
  if (!state) {
    appUtilities.workingDirHandle = null;
  }
}

// Save selected properties into user profile
appUtilities.setUserProfile = function () {
  const cy = appUtilities.getActiveCy();
  const currentGeneralProperties = appUtilities.getScratch(cy, "currentGeneralProperties");
  const currentLayoutProperties = appUtilities.getScratch(cy, "currentLayoutProperties") || {};
  
  const userProfile = {
    generalProperties: {
      compoundPadding: currentGeneralProperties.compoundPadding,
      arrowScale: currentGeneralProperties.arrowScale,
      allowCompoundNodeResize: currentGeneralProperties.allowCompoundNodeResize,
      inferNestingOnLoad: currentGeneralProperties.inferNestingOnLoad,
      enablePorts: currentGeneralProperties.enablePorts,
      enableEntityStateSynchronization: currentGeneralProperties.enableEntityStateSynchronization,
      enableSIFTopologyGrouping: currentGeneralProperties.enableSIFTopologyGrouping,
      rememberDirectoryToPersist: currentGeneralProperties.rememberDirectoryToPersist,
      storeUserProfile: true,
      boundarySnapThreshold: currentGeneralProperties.boundarySnapThreshold,
      calculateBoundaryPadding: currentGeneralProperties.calculateBoundaryPadding,
      extraHighlightThickness: currentGeneralProperties.extraHighlightThickness,
      highlightColor: currentGeneralProperties.highlightColor,
      showComplexName: currentGeneralProperties.showComplexName,
      adjustNodeLabelFontSizeAutomatically: currentGeneralProperties.adjustNodeLabelFontSizeAutomatically,
      fitLabelsToNodes: currentGeneralProperties.fitLabelsToNodes,
      fitLabelsToInfoboxes: currentGeneralProperties.fitLabelsToInfoboxes,
      dynamicLabelSize: currentGeneralProperties.dynamicLabelSize,
      recalculateLayoutOnComplexityManagement: currentGeneralProperties.recalculateLayoutOnComplexityManagement,
      rearrangeOnComplexityManagement: currentGeneralProperties.rearrangeOnComplexityManagement,
      keepBendPointPositionsFixed: currentGeneralProperties.keepBendPointPositionsFixed,
      animateOnDrawingChanges: currentGeneralProperties.animateOnDrawingChanges,
      mapColorScheme: currentGeneralProperties.mapColorScheme,
      mapColorSchemeStyle: currentGeneralProperties.mapColorSchemeStyle,
      allowSimpleChemicalCloning: currentGeneralProperties.allowSimpleChemicalCloning,
      simpleChemicalCloningThreshold: currentGeneralProperties.simpleChemicalCloningThreshold,
      epnMatchingPercentage: currentGeneralProperties.epnMatchingPercentage,
      processIncomingContribution: currentGeneralProperties.processIncomingContribution,
      processOutgoingContribution: currentGeneralProperties.processOutgoingContribution,
      processAgentContribution: currentGeneralProperties.processAgentContribution,
      overallProcessPercentage: currentGeneralProperties.overallProcessPercentage,
      complexMatchPercentage: currentGeneralProperties.complexMatchPercentage
    },
    layoutProperties: {
      layoutStyle: currentLayoutProperties.layoutStyle,
      name: currentLayoutProperties.name,
      nodeRepulsion: currentLayoutProperties.nodeRepulsion,
      idealEdgeLength: currentLayoutProperties.idealEdgeLength,
      edgeElasticity: currentLayoutProperties.edgeElasticity,
      nestingFactor: currentLayoutProperties.nestingFactor,
      gravity: currentLayoutProperties.gravity,
      gravityRange: currentLayoutProperties.gravityRange,
      gravityCompound: currentLayoutProperties.gravityCompound,
      gravityRangeCompound: currentLayoutProperties.gravityRangeCompound,
      numIter: currentLayoutProperties.numIter,
      tilingPaddingVertical: currentLayoutProperties.tilingPaddingVertical,
      tilingPaddingHorizontal: currentLayoutProperties.tilingPaddingHorizontal,
      tile: currentLayoutProperties.tile,
      packComponents: currentLayoutProperties.packComponents,
      randomize: currentLayoutProperties.randomize,
      incremental: currentLayoutProperties.incremental !== undefined ? currentLayoutProperties.incremental : !currentLayoutProperties.randomize,
      initialEnergyOnIncremental: currentLayoutProperties.initialEnergyOnIncremental,
      improveFlow: currentLayoutProperties.improveFlow,
      orse: {
        nodeRepulsion: currentLayoutProperties.orse ? currentLayoutProperties.orse.nodeRepulsion : undefined,
        idealEdgeLength: currentLayoutProperties.orse ? currentLayoutProperties.orse.idealEdgeLength : undefined,
        edgeElasticity: currentLayoutProperties.orse ? currentLayoutProperties.orse.edgeElasticity : undefined,
        maxIterations: currentLayoutProperties.orse ? currentLayoutProperties.orse.maxIterations : undefined,
        initialCoolingFactor: currentLayoutProperties.orse ? currentLayoutProperties.orse.initialCoolingFactor : undefined,
        orthogonalizationInterval: currentLayoutProperties.orse ? currentLayoutProperties.orse.orthogonalizationInterval : undefined,
        orthogonalityThresholdDeg: currentLayoutProperties.orse ? currentLayoutProperties.orse.orthogonalityThresholdDeg : undefined,
        thresholdIncrementDeg: currentLayoutProperties.orse ? currentLayoutProperties.orse.thresholdIncrementDeg : undefined,
        edgeSeparation: currentLayoutProperties.orse ? currentLayoutProperties.orse.edgeSeparation : undefined,
        quasiOrthogonal: currentLayoutProperties.orse ? currentLayoutProperties.orse.quasiOrthogonal : undefined,
        compaction: currentLayoutProperties.orse ? currentLayoutProperties.orse.compaction : undefined,
      }
    },
    simulationProperties: {
      simulationStart: $("#inspector-simulation-start").val(),
      simulationEnd: $("#inspector-simulation-end").val(),
      simulationStep: $("#inspector-simulation-step").val()
    }
  };

  localStorage.setItem("userProfile", JSON.stringify(userProfile));
};

// Update a specific property in the user profile
appUtilities.setUserProfileProperty = function (propertySection, propertyName, propertyValue) {
  let userProfile = localStorage.getItem("userProfile");

  if (userProfile) {
    userProfile = JSON.parse(userProfile);

    if (!userProfile[propertySection]) {
      userProfile[propertySection] = {};
    }

    if (propertyName.indexOf('.') >= 0) {
      let parts = propertyName.split('.');
      let current = userProfile[propertySection];
      for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) {
          current[parts[i]] = {};
        }
        current = current[parts[i]];
      }
      current[parts[parts.length - 1]] = propertyValue;
    } else {
      userProfile[propertySection][propertyName] = propertyValue;
    }
    localStorage.setItem("userProfile", JSON.stringify(userProfile));
  }
};

// Get user profile
// If a section is provided returns only that part else returns entire profile
appUtilities.getUserProfile = function (propertySection) {
  let userProfile = localStorage.getItem("userProfile");

  if (!userProfile) {
    return {}; 
  }

  userProfile = JSON.parse(userProfile);

  if (!propertySection) {
    return userProfile;
  } 
  return userProfile[propertySection] || {};
};

// Remove user profile
appUtilities.removeUserProfile = function () {
  localStorage.removeItem("userProfile");
};

// Check if user profile exists
appUtilities.hasUserProfile = function () {
  return localStorage.getItem("userProfile") !== null;
};

module.exports = appUtilities;
