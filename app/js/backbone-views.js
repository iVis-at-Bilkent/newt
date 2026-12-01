var jquery = ($ = require("jquery"));
var _ = require("underscore");
var Backbone = require("backbone");
var chroma = require("chroma-js");
var FileSaver = require("file-saver");
var cytoscape = require("cytoscape");
var chise = require("chise");
var Plotly = require('plotly.js-dist');

var appUtilities = require("./app-utilities");
var setFileContent = appUtilities.setFileContent.bind(appUtilities);
const colorPickerUtils = require("./color-picker-utils");
const databaseUtilities = require("./database-utilities");
const { data } = require("jquery");
//var annotationsHandler = require('./annotations-handler');

// since biogene service from PC is not available any more, we now give link to gene properties in My Cancer Genome organization
///**
// * Backbone view for the BioGene information.
// */
//var BioGeneView = Backbone.View.extend({
//  /*
//   * Copyright 2013 Memorial-Sloan Kettering Cancer Center.
//   *
//   * This file is part of PCViz.
//   *
//   * PCViz is free software: you can redistribute it and/or modify
//   * it under the terms of the GNU Lesser General Public License as published by
//   * the Free Software Foundation, either version 3 of the License, or
//   * (at your option) any later version.
//   *
//   * PCViz is distributed in the hope that it will be useful,
//   * but WITHOUT ANY WARRANTY; without even the implied warranty of
//   * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
//   * GNU Lesser General Public License for more details.
//   *
//   * You should have received a copy of the GNU Lesser General Public License
//   * along with PCViz. If not, see <http://www.gnu.org/licenses/>.
//   */
//
//  render: function () {
//    // pass variables in using Underscore.js template
//    var variables = {
//      geneDescription: this.model.geneDescription,
//      geneAliases: this.parseDelimitedInfo(this.model.geneAliases, ":", ",", null),
//      geneDesignations: this.parseDelimitedInfo(this.model.geneDesignations, ":", ",", null),
//      geneLocation: this.model.geneLocation,
//      geneMim: this.model.geneMim,
//      geneId: this.model.geneId,
//      geneUniprotId: this.extractFirstUniprotId(this.model.geneUniprotMapping),
//      geneUniprotLinks: this.generateUniprotLinks(this.model.geneUniprotMapping),
//      geneSummary: this.model.geneSummary
//    };
//
//    // compile the template using underscore
//    var template = _.template($("#biogene-template").html());
//    template = template(variables);
//
//    // load the compiled HTML into the Backbone "el"
//    this.$el.html(template);
//
//    // format after loading
//    this.format(this.model);
//
//    return this;
//  },
//  format: function ()
//  {
//    // hide rows with undefined data
//    if (this.model.geneDescription == undefined)
//      this.$el.find(".biogene-description").hide();
//
//    if (this.model.geneAliases == undefined)
//      this.$el.find(".biogene-aliases").hide();
//
//    if (this.model.geneDesignations == undefined)
//      this.$el.find(".biogene-designations").hide();
//
//    if (this.model.geneChromosome == undefined)
//      this.$el.find(".biogene-chromosome").hide();
//
//    if (this.model.geneLocation == undefined)
//      this.$el.find(".biogene-location").hide();
//
//    if (this.model.geneMim == undefined)
//      this.$el.find(".biogene-mim").hide();
//
//    if (this.model.geneId == undefined)
//      this.$el.find(".biogene-id").hide();
//
//    if (this.model.geneUniprotMapping == undefined)
//      this.$el.find(".biogene-uniprot-links").hide();
//
//    if (this.model.geneSummary == undefined)
//      this.$el.find(".node-details-summary").hide();
//
//    var expanderOpts = {slicePoint: 150,
//      expandPrefix: ' ',
//      expandText: ' (...)',
//      userCollapseText: ' (show less)',
//      moreClass: 'expander-read-more',
//      lessClass: 'expander-read-less',
//      detailClass: 'expander-details',
//      // do not use default effects
//      // (see https://github.com/kswedberg/jquery-expander/issues/46)
//      expandEffect: 'fadeIn',
//      collapseEffect: 'fadeOut'};
//
//    $(".biogene-info .expandable").expander(expanderOpts);
//
//    expanderOpts.slicePoint = 2; // show comma and the space
//    expanderOpts.widow = 0; // hide everything else in any case
//  },
//  generateUniprotLinks: function (mapping) {
//    var formatter = function (id) {
//      return _.template($("#uniprot-link-template").html(), {id: id});
//    };
//
//    if (mapping == undefined || mapping == null)
//    {
//      return "";
//    }
//
//    // remove first id (assuming it is already processed)
//    if (mapping.indexOf(':') < 0)
//    {
//      return "";
//    }
//    else
//    {
//      mapping = mapping.substring(mapping.indexOf(':') + 1);
//      return ', ' + this.parseDelimitedInfo(mapping, ':', ',', formatter);
//    }
//  },
//  extractFirstUniprotId: function (mapping) {
//    if (mapping == undefined || mapping == null)
//    {
//      return "";
//    }
//
//    var parts = mapping.split(":");
//
//    if (parts.length > 0)
//    {
//      return parts[0];
//    }
//
//    return "";
//  },
//  parseDelimitedInfo: function (info, delimiter, separator, formatter) {
//    // do not process undefined or null values
//    if (info == undefined || info == null)
//    {
//      return info;
//    }
//
//    var text = "";
//    var parts = info.split(delimiter);
//
//    if (parts.length > 0)
//    {
//      if (formatter)
//      {
//        text = formatter(parts[0]);
//      }
//      else
//      {
//        text = parts[0];
//      }
//    }
//
//    for (var i = 1; i < parts.length; i++)
//    {
//      text += separator + " ";
//
//      if (formatter)
//      {
//        text += formatter(parts[i]);
//      }
//      else
//      {
//        text += parts[i];
//      }
//    }
//
//    return text;
//  }
//});

/**
 * Backbone view for the Chemical information.
 */
var ChemicalView = Backbone.View.extend({
  render: function () {
    // pass variables in using Underscore.js template
    var variables = {
      chemicalDescription: this.model.description[0],
      chebiName: this.model.label,
      chebiID: this.model.obo_id.substring(6, this.model.obo_id.length), //Gets only the nr from ChEBI:15422 format
    };

    // compile the template using underscore
    var template = _.template($("#chemical-template").html());
    template = template(variables);

    // load the compiled HTML into the Backbone "el"
    this.$el.html(template);

    // format after loading
    this.format(this.model);

    return this;
  },
  format: function () {
    // hide rows with undefined data
    if (this.model.label == undefined) this.$el.find(".chebi-name").hide();

    if (this.model.description[0] == undefined)
      this.$el.find(".chemical-description").hide();

    if (this.model.obo_id == undefined) this.$el.find(".chebi-id").hide();

    var expanderOpts = {
      slicePoint: 150,
      expandPrefix: " ",
      expandText: " (...)",
      userCollapseText: " (show less)",
      moreClass: "expander-read-more",
      lessClass: "expander-read-less",
      detailClass: "expander-details",
      // do not use default effects
      // (see https://github.com/kswedberg/jquery-expander/issues/46)
      expandEffect: "fadeIn",
      collapseEffect: "fadeOut",
    };

    $(".chemical-description .expandable").expander(expanderOpts);

    expanderOpts.slicePoint = 2; // show comma and the space
    expanderOpts.widow = 0; // hide everything else in any case
  },
});

/**
 * SBGN Layout view for the Sample Application.
 */
var LayoutPropertiesView = Backbone.View.extend({
  initialize: function () {},
  copyProperties: function () {
    // use active cy instance
    var cy = appUtilities.getActiveCy();

    // clone default layout props
    var clonedProp = $.extend(true, {}, appUtilities.defaultLayoutProperties);

    // reset current layout props
    appUtilities.setScratch(cy, "currentLayoutProperties", clonedProp);

    // return cloned props to make them accessible
    return clonedProp;
  },
  getLayoutOptions: function (preferences, _chiseInstance, layoutStyleOverride) {
    // if chise instance param is not set use the recently active chise instance
    var chiseInstance = _chiseInstance || appUtilities.getActiveChiseInstance();

    // get associated cy instance
    var cy = chiseInstance.getCy();

    var currentLayoutProperties = appUtilities.getScratch(
      cy,
      "currentLayoutProperties"
    );

    // if preferences param is not set use an empty map not to override any layout option
    if (preferences === undefined) {
      preferences = {};
    }

    var layoutStyle =
      layoutStyleOverride || currentLayoutProperties.layoutStyle || "force-directed";
    var fcosePreferences = preferences || {};
    var options;

    if (layoutStyle === "orthogonal") {
      options = {
        name: "orse",
        animate: "end",
        animationEasing: currentLayoutProperties.animationEasing,
        animationDuration: currentLayoutProperties.animationDuration,
        fit: currentLayoutProperties.fit,
        padding: currentLayoutProperties.padding,
        nodeRepulsion: currentLayoutProperties.orse.nodeRepulsion,
        idealEdgeLength: currentLayoutProperties.orse.idealEdgeLength,
        edgeElasticity: currentLayoutProperties.orse.edgeElasticity,
        maxIterations: currentLayoutProperties.orse.maxIterations,
        initialCoolingFactor: currentLayoutProperties.orse.initialCoolingFactor,
        orthogonalizationInterval: currentLayoutProperties.orse.orthogonalizationInterval,
        orthogonalityThresholdDeg: currentLayoutProperties.orse.orthogonalityThresholdDeg,
        thresholdIncrementDeg: currentLayoutProperties.orse.thresholdIncrementDeg,
        edgeSeparation: currentLayoutProperties.orse.edgeSeparation,
        quasiOrthogonal: currentLayoutProperties.orse.quasiOrthogonal,
        compaction: currentLayoutProperties.orse.compaction,
        // From the defaults: layout settings undo copies the current settings as JSON,
        // which drops functions.
        boundaryNodeConstraint: appUtilities.defaultLayoutProperties.boundaryNodeConstraint,
      };
    } else {
      options = {
        name: "fcose",
        quality: currentLayoutProperties.quality,
        samplingType: currentLayoutProperties.samplingType,
        sampleSize: currentLayoutProperties.sampleSize,
        nodeSeparation: currentLayoutProperties.nodeSeparation,
        piTol: currentLayoutProperties.piTol,
        nodeDimensionsIncludeLabels:
          currentLayoutProperties.nodeDimensionsIncludeLabels,
        nodeRepulsion: currentLayoutProperties.nodeRepulsion,
        idealEdgeLength: currentLayoutProperties.idealEdgeLength,
        edgeElasticity: currentLayoutProperties.edgeElasticity,
        nestingFactor: currentLayoutProperties.nestingFactor,
        gravity: currentLayoutProperties.gravity,
        numIter: currentLayoutProperties.numIter,
        fit: currentLayoutProperties.fit,
        padding: currentLayoutProperties.padding,
        animationEasing: currentLayoutProperties.animationEasing,
        animate: currentLayoutProperties.animate,
        animationDuration: currentLayoutProperties.animationDuration,
        randomize: currentLayoutProperties.randomize,
        tile: currentLayoutProperties.tile,
        tilingPaddingVertical: currentLayoutProperties.tilingPaddingVertical,
        tilingPaddingHorizontal: currentLayoutProperties.tilingPaddingHorizontal,
        gravityRangeCompound: currentLayoutProperties.gravityRangeCompound,
        gravityCompound: currentLayoutProperties.gravityCompound,
        gravityRange: currentLayoutProperties.gravityRange,
        initialEnergyOnIncremental:
          currentLayoutProperties.initialEnergyOnIncremental,
        improveFlow: currentLayoutProperties.improveFlow,
        packComponents: currentLayoutProperties.packComponents,
        parentSideAdhesion: currentLayoutProperties.parentSideAdhesion,
        boundaryNodeConstraint: currentLayoutProperties.boundaryNodeConstraint,
      };
      options = $.extend({}, options, fcosePreferences);
    }

    return options;
  },
  updateLayoutStyleInputs: function () {
    if (appUtilities.mapTabRearrangementPanel) {
      appUtilities.mapTabRearrangementPanel.updateLayoutStyleInputs();
    }
  },
  getLayoutNameForStyle: function (layoutStyle) {
    return layoutStyle === "orthogonal" ? "orse" : "fcose";
  },
  applyLayout: function (preferences, notUndoable, _chiseInstance, layoutPropertiesBefore) {
    // if chise instance param is not set use the recently active chise instance
    var chiseInstance = _chiseInstance || appUtilities.getActiveChiseInstance();
    var options = this.getLayoutOptions(preferences, _chiseInstance);
    if (!notUndoable) {
      if (layoutPropertiesBefore !== undefined) {
        options.layoutPropertiesBefore = $.extend(true, {}, layoutPropertiesBefore);
      }

      options.layoutPropertiesAfter = $.extend(
        true,
        {},
        appUtilities.getScratch(chiseInstance.getCy(), "currentLayoutProperties")
      );
    }

    chiseInstance.performLayout(options, notUndoable);
  },
  runStaticOrthogonalLayout: function (fcosePreferences, _chiseInstance) {
    var chiseInstance = _chiseInstance || appUtilities.getActiveChiseInstance();
    var cy = chiseInstance.getCy();
    var currentLayoutProperties = appUtilities.getScratch(
      cy,
      "currentLayoutProperties"
    );

    if ((currentLayoutProperties.layoutStyle || "force-directed") !== "orthogonal") {
      return false;
    }

    // fCoSE only gives OrSE its starting positions. It runs without animation or fit, so
    // nothing is drawn before OrSE, which animates once from the positions before fCoSE.
    var fcoseOptions = this.getLayoutOptions(
      fcosePreferences,
      chiseInstance,
      "force-directed"
    );
    fcoseOptions.animate = false;
    fcoseOptions.fit = false;
    var positionsBefore = {};
    cy.nodes().forEach(function (node) {
      positionsBefore[node.id()] = { x: node.position("x"), y: node.position("y") };
    });
    cy.elements().filter(":visible").layout(fcoseOptions).run();

    var orseOptions = this.getLayoutOptions({}, chiseInstance);
    orseOptions.animate = fcosePreferences.animate ? "end" : false;
    orseOptions.animateFrom = positionsBefore;
    var undoStack = cy.undoRedo ? cy.undoRedo().getUndoStack() : [];
    var undoStackSize = undoStack.length;
    chiseInstance.performLayout(orseOptions);

    // The OrSE undo step saved the fCoSE positions, both as its own positions and in the
    // element jsons sbgnviz restores on undo, so undo would return there with the edges of
    // the layout before. It returns to the positions before fCoSE instead.
    var orseAction = undoStack[undoStack.length - 1];
    if (undoStack.length > undoStackSize && orseAction.name === "layout") {
      Object.keys(positionsBefore).forEach(function (id) {
        if (orseAction.args[id]) orseAction.args[id] = positionsBefore[id];
      });
      (orseAction.args.allElements || []).forEach(function (json) {
        var position = json.group === "nodes" && positionsBefore[json.data.id];
        if (position) json.position = position;
      });
    }
    return true;
  },
  render: function () {
    if (!$('#inspector-map-tab').hasClass('active')) {
      $('#inspector-map-tab a').tab('show');
    }
    var $collapse = $('#sbgn-inspector-map-properties-rearrangement');
    if ($collapse.length && !$collapse.hasClass('in')) {
      $collapse.collapse('show');
    }
    return this;
  },
});

var ColorSchemeInspectorView = Backbone.View.extend({
  initialize: function () {
    var self = this;

    var schemes = appUtilities.mapColorSchemes;
    var schemes_gradient = Object.assign({}, schemes);
    var schemes_3D = Object.assign({}, schemes);
    var invertedScheme = {}; // key: scheme_id, value: scheme that is inverse of another scheme

    for (var id in schemes) {
      var previewColors = schemes[id].preview;

      if (invertedScheme[id]) {
        // this scheme is the complement of a previous one
        schemes[id].isDisplayed = false;
      } else if (schemes[id].invert) {
        // this scheme has a complement
        invertedScheme[schemes[id].invert] = id;
        schemes[id].isDisplayed = true;
      } else if (schemes[id].name == "Pure White") {
        // pure white is not an option for color scheme selection
        continue;
      } else {
        // scheme has no complement, display it normally
        schemes[id].isDisplayed = true;
      }

      schemes_gradient[id] = Object.assign({}, schemes[id]);
      schemes_3D[id] = Object.assign({}, schemes[id]);

      var colorCount = previewColors.length;
      var htmlS = "";
      var htmlG = "";
      var html3D = "";

      for (var i = 0; i < colorCount; i++) {
        var color = chroma(previewColors[i]);
        // apply default alpha of elements backgrounds, to make it look more like reality
        color = color.alpha(0.5);
        var prct = 100 / colorCount;
        htmlS +=
          "<div style='float:left; width:" +
          prct +
          "%; height:100%; background-color:" +
          color.css() +
          "'></div>";
        htmlG +=
          "<img style='float:left; width:" +
          prct +
          "%; height:100%;' src='" +
          appUtilities.colorCodeToGradientImage[previewColors[i]] +
          "'>";
        html3D +=
          "<img style='float:left; width:" +
          prct +
          "%; height:100%;' src='" +
          appUtilities.colorCodeTo3DImage[previewColors[i]] +
          "'>";
      }

      schemes[id].previewHtml = htmlS;
      schemes_gradient[id].previewHtml = htmlG;
      schemes_3D[id].previewHtml = html3D;
    }

    this.schemes = schemes;
    this.schemes_gradient = schemes_gradient;
    this.schemes_3D = schemes_3D;

    // clone markers that are background images (unspecified entity and perturbing agent)
    // get removed when color scheme is updated
    var updateCloneMarkers = function () {
      var chiseInstance = appUtilities.getActiveChiseInstance();
      var cy = appUtilities.getActiveCy();
      var nodesThatNeedCloneMarkerUpdate = cy.nodes().filter(function (node) {
        return (
          (node.data("class") === "unspecified entity" ||
            node.data("class") === "perturbing agent") &&
          node.data("clonemarker")
        );
      });
      chiseInstance.redrawCloneMarkers(nodesThatNeedCloneMarkerUpdate, true);
    };

    // attach events
    $(document).on("click", "div.color-scheme-choice", function (evt) {
      var cy = appUtilities.getActiveCy();
      var scheme_type = appUtilities.getScratch(
        cy,
        "currentGeneralProperties"
      ).mapColorSchemeStyle;
      var raw_id = $(this).attr("id");
      var scheme_id = raw_id.replace("map-color-scheme_", "");
      // set property if user profile exists
      appUtilities.setUserProfileProperty("generalProperties", "mapColorScheme", scheme_id);
      appUtilities.applyMapColorScheme(scheme_id, scheme_type, self);
      updateCloneMarkers();
    });

    $(document).on(
      "change",
      "#color-scheme-inspector-style-select",
      function (event) {
        var cy = appUtilities.getActiveCy();
        var current_scheme_id = appUtilities.getScratch(
          cy,
          "currentGeneralProperties"
        ).mapColorScheme;
        //change the currently displayed html element
        var selected_style = $("#color-scheme-inspector-style-select").val();
        // set property if user profile exists
        appUtilities.setUserProfileProperty("generalProperties", "mapColorSchemeStyle", selected_style);
        //change to the color scheme choice to match current style
        appUtilities.applyMapColorScheme(
          current_scheme_id,
          selected_style,
          self
        );
        updateCloneMarkers();
      }
    );

    $(document).on("click", "div.color-scheme-invert-button", function (evt) {
      var raw_id = $(this).attr("id");
      var cy = appUtilities.getActiveCy();
      var scheme_type = appUtilities.getScratch(
        cy,
        "currentGeneralProperties"
      ).mapColorSchemeStyle;
      var scheme_id = raw_id.replace("map-color-scheme_invert_", "");
      var inverted_id = schemes[scheme_id].invert;
      // set property if user profile exists
      appUtilities.setUserProfileProperty("generalProperties", "mapColorScheme", inverted_id);
      appUtilities.applyMapColorScheme(inverted_id, scheme_type, self);
      updateCloneMarkers();
    });

    $(document).on("click", "#map-color-scheme-default-button", function (evt) {
      var cy = appUtilities.getActiveCy();
      var defaultColorScheme =
        appUtilities.defaultGeneralProperties.mapColorScheme;
      var defaultColorSchemeStyle =
        appUtilities.defaultGeneralProperties.mapColorSchemeStyle;
      if (appUtilities.hasUserProfile()) {
        appUtilities.setUserProfileProperty("generalProperties", "mapColorScheme", defaultColorScheme);
        appUtilities.setUserProfileProperty("generalProperties", "mapColorSchemeStyle", defaultColorSchemeStyle);
      }
      appUtilities.applyMapColorScheme(
        defaultColorScheme,
        defaultColorSchemeStyle,
        self
      ); // default color scheme
      updateCloneMarkers();
    });
  },
  changeStyle: function (style) {
    if (style == "solid") {
      $("#solid-color-scheme-display").show();
      $("#gradient-color-scheme-display").hide();
      $("#3D-color-scheme-display").hide();
      $("#color-scheme-inspector-style-select").val("solid");
    } else if (style == "gradient") {
      $("#solid-color-scheme-display").hide();
      $("#gradient-color-scheme-display").show();
      $("#3D-color-scheme-display").hide();
      $("#color-scheme-inspector-style-select").val("gradient");
    } else if (style == "3D") {
      $("#solid-color-scheme-display").hide();
      $("#gradient-color-scheme-display").hide();
      $("#3D-color-scheme-display").show();
      $("#color-scheme-inspector-style-select").val("3D");
    }
  },
  render: function () {
    this.template = _.template($("#color-scheme-inspector-template").html());
    var cy = appUtilities.getActiveCy();
    // scheme_type and current_scheme are used to highlight the current color scheme with the javascript embedded to color-scheme-inspector-template div(line: 2337 in index.html)
    var scheme_type = $("#color-scheme-inspector-style-select").val();
    var current_scheme = appUtilities.getScratch(
      cy,
      "currentGeneralProperties"
    ).mapColorScheme;

    this.$el.empty();
    this.$el.html(
      this.template({
        schemes: this.schemes,
        schemes_gradient: this.schemes_gradient,
        schemes_3D: this.schemes_3D,
        scheme_type: scheme_type,
        current_scheme: current_scheme,
      })
    );

    return this;
  },
});

// provide common functions for different views tied to
// inspector map panels
var GeneralPropertiesParentView = Backbone.View.extend({
  // Apply the properties as they are set
  applyUpdate: function () {
    // use active chise instance
    var chiseInstance = appUtilities.getActiveChiseInstance();

    // use the associated cy instance
    var cy = appUtilities.getActiveCy();

    // get currentGeneralProperties for cy
    var currentGeneralProperties = appUtilities.getScratch(
      cy,
      "currentGeneralProperties"
    );

    // get topologyGrouping instance for cy
    var topologyGrouping = chiseInstance.sifTopologyGrouping;

    chiseInstance.setShowComplexName(currentGeneralProperties.showComplexName);
    if (chiseInstance.getSbgnvizInstance().setCalculateBoundaryPadding) {
      chiseInstance.getSbgnvizInstance().setCalculateBoundaryPadding(currentGeneralProperties.calculateBoundaryPadding);
    }
    chiseInstance.refreshPaddings(); // Refresh/recalculate paddings

    if (currentGeneralProperties.enablePorts) {
      chiseInstance.enablePorts();
    } else {
      chiseInstance.disablePorts();
    }

    if (currentGeneralProperties.enableEntityStateSynchronization) {
      appUtilities.synchronizeStates();
    } 

    if (currentGeneralProperties.rememberDirectoryToPersist) {
      appUtilities.setRememberDirectoryToPersist(true);
    } else {
      appUtilities.setRememberDirectoryToPersist(false);
    }

    if (currentGeneralProperties.allowCompoundNodeResize) {
      chiseInstance.considerCompoundSizes();
    } else {
      chiseInstance.omitCompoundSizes();
    }

    // Refresh resize grapples
    cy.nodeEditing("get").refreshGrapples();

    cy.style().update();

    $(document).trigger("saveGeneralProperties", cy);
  },
  setPropertiesToDefault: function () {
    var cy = appUtilities.getActiveCy();
    var clonedProps = _.clone(appUtilities.defaultGeneralProperties);
    appUtilities.setScratch(cy, "currentGeneralProperties", clonedProps);
  },
});

// inherit from GeneralPropertiesParentView
var MapTabGeneralPanel = GeneralPropertiesParentView.extend({
  initialize: function () {
    var self = this;
    // initialize undo-redo parameters
    self.params = {};
    self.params.compoundPadding = {
      id: "compound-padding",
      type: "text",
      property: "currentGeneralProperties.compoundPadding",
      update: self.applyUpdate,
    };

    self.params.arrowScale = {
      id: "arrow-scale",
      type: "range",
      property: "currentGeneralProperties.arrowScale",
    };

    self.params.allowCompoundNodeResize = {
      id: "allow-compound-node-resize",
      type: "checkbox",
      property: "currentGeneralProperties.allowCompoundNodeResize",
      update: self.applyUpdate,
    };

    self.params.inferNestingOnLoad = {
      id: "infer-nesting-on-load",
      type: "checkbox",
      property: "currentGeneralProperties.inferNestingOnLoad",
    };

    self.params.enablePorts = {
      id: "enable-ports",
      type: "checkbox",
      property: "currentGeneralProperties.enablePorts",
      update: self.applyUpdate,
    };

    self.params.enableEntityStateSynchronization = {
      id: "enable-entity-state-synchronization",
      type: "checkbox",
      property: "currentGeneralProperties.enableEntityStateSynchronization",
      update: self.applyUpdate,
    };

    self.params.enableSIFTopologyGrouping = {
      id: "enable-sif-topology-grouping",
      type: "checkbox",
      property: "currentGeneralProperties.enableSIFTopologyGrouping",
      update: self.applyUpdate,
    };

    self.params.rememberDirectoryToPersist = {
      id: "remember-directory-to-persist",
      type: "checkbox",
      property: "currentGeneralProperties.rememberDirectoryToPersist",
      update: self.applyUpdate,
    };

    self.params.storeUserProfile = {
      id: "store-user-profile",
      type: "checkbox",
      property: "currentGeneralProperties.storeUserProfile",
      update: self.applyUpdate,
    };

    self.params.boundarySnapThreshold = {
      id: "boundary-snap-threshold",
      type: "text",
      property: "currentGeneralProperties.boundarySnapThreshold",
      update: self.applyUpdate,
    };

    self.params.calculateBoundaryPadding = {
      id: "calculate-boundary-padding",
      type: "checkbox",
      property: "currentGeneralProperties.calculateBoundaryPadding",
      update: self.applyUpdate,
    };

    self.params.mapName = {
      id: "map-name",
      type: "text",
      property: "currentGeneralProperties.mapName",
    };

    self.params.mapDescription = {
      id: "map-description",
      type: "text",
      property: "currentGeneralProperties.mapDescription",
    };

    self.params.extraHighlightThickness = {
      id: "highlight-thickness",
      type: "range",
      property: "currentGeneralProperties.extraHighlightThickness",
    };

    self.params.highlightColor = {
      id: "highlight-color",
      type: "color",
      property: "currentGeneralProperties.highlightColor",
    };

    self.params.autoRemoveBends = {
      id: "auto-remove-bends",
      type: "checkbox",
      property: "currentGeneralProperties.autoRemoveBends",
      update: self.applyUpdate,
    };

    // general properties part
    $(document).on("change", "#map-name", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.mapName.value = $("#map-name").val();

      // TODO while making such calls appUtilities.undoable flag should be checked
      // if it is not true then the operation should not be undoable
      cy.undoRedo().do("changeMenu", self.params.mapName);

      // use the panel id as the network key
      var networkKey = cy.container().id;

      // update the network tab description as the map name is just changed
      appUtilities.updateNetworkTabDesc(networkKey);

      $("#map-name").blur();
    });

    $(document).on("change", "#map-description", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.mapDescription.value = $("#map-description").val();
      cy.undoRedo().do("changeMenu", self.params.mapDescription);
      $("#map-description").blur();
    });

    $(document).on("change", "#map-type", function (evt) {
      //Added SBML map type here

      var callback = function () {
        $("#map-type").val(chiseInstance.getMapType());
        var activeChiseId =
          appUtilities.networkIdsStack[appUtilities.networkIdsStack.length - 1];
        $("#" + appUtilities.getMapTypeDivId(activeChiseId)).text(
          appUtilities.getTabLabelName(chiseInstance.getMapType())
        );
      };
      // use active cy instance
      var cy = appUtilities.getActiveCy();
      var chiseInstance = appUtilities.getActiveChiseInstance();
      var elements = cy.elements();

      var newMapType = $("#map-type").val();
      if (cy.elements().length == 0) {
        //chiseInstance.elementUtilities.setMapType(newMapType);
        cy.undoRedo().do("changeMapType", {
          mapType: newMapType,
          callback: callback,
        });
        $(document).trigger("changeMapTypeFromMenu", [newMapType]);
        return;
      }
      var currentMapType = chiseInstance.getMapType();
      var validChange = false;
      if (
        (currentMapType == "PD" ||
          currentMapType == "AF" ||
          currentMapType == "SIF" ||
          currentMapType == "SBML") &&
        newMapType == "HybridAny" &&
        !validChange
      ) {
        validChange = true;

        //ok
      } else if (
        (currentMapType == "PD" || currentMapType == "AF") &&
        (newMapType == "HybridAny" || newMapType == "HybridPDAF") &&
        !validChange
      ) {
        validChange = true;
        //ok
      } else if (
        (currentMapType == "HybridPDAF") &&
        (newMapType == "HybridAny" || newMapType == "HybridPDAF") &&
        !validChange
      ) {
        validChange = true;
      } else if (
        (currentMapType == "HybridPDAF") &&
        (newMapType == "PD" || newMapType == "AF")
      ) {
        if (newMapType == "PD") {
          //check no AF elements in network
          var checkType = true;
          for (var i = 0; i < elements.length && checkType; i++) {
            if (elements[i].data("language") == "AF") {
              checkType = false;
            }
          }
          validChange = checkType;
        } else {
          //check no PD elements in network
          var checkType = true;
          for (var i = 0; i < elements.length && checkType; i++) {
            if (elements[i].data("language") == "PD") {
              checkType = false;
            }
          }
          validChange = checkType;
        }
      } else if (currentMapType == "HybridAny" && !validChange) {
        if (newMapType == "HybridPDAF") {
          //check no SIF and SBML elements in network
          var checkType = true;
          for (var i = 0; i < elements.length && checkType; i++) {
            if (
              elements[i].data("language") == "SIF" ||
              elements[i].data("language") == "SBML"
            ) {
              checkType = false;
            }
          }
          validChange = checkType;
        } else if (newMapType == "PD") {
          //check no AF  OR SIF elements in network
          var checkType = true;
          for (var i = 0; i < elements.length && checkType; i++) {
            if (
              elements[i].data("language") == "AF" ||
              elements[i].data("language") == "SIF" ||
              elements[i].data("language") == "SBML"
            ) {
              checkType = false;
            }
          }
          validChange = checkType;
        } else if (newMapType == "AF") {
          //check no PD  OR SIF elements in netwrok
          var checkType = true;
          for (var i = 0; i < elements.length && checkType; i++) {
            if (
              elements[i].data("language") == "PD" ||
              elements[i].data("language") == "SIF" ||
              elements[i].data("language") == "SBML"
            ) {
              checkType = false;
            }
          }

          validChange = checkType;
        } else if (newMapType == "SIF") {
          //check no PD, AF or SBML elements in network
          var checkType = true;
          for (var i = 0; i < elements.length && checkType; i++) {
            if (
              elements[i].data("language") == "PD" ||
              elements[i].data("language") == "AF" ||
              elements[i].data("language") == "SBML" ||
              elements[i].data("class").includes("compartment")
            ) {
              checkType = false;
            }
          }
          validChange = checkType;
        } else if (newMapType == "SBML") {
          //check no PD  AF or SIF elements in netwrok
          var checkType = true;
          for (var i = 0; i < elements.length && checkType; i++) {
            if (
              elements[i].data("language") == "PD" ||
              elements[i].data("language") == "SIF" ||
              elements[i].data("language") == "AF"
            ) {
              checkType = false;
            }
          }
        } else {
          //check no PD  OR AF elements in netwrok
          var checkType = true;
          for (var i = 0; i < elements.length && checkType; i++) {
            if (
              elements[i].data("language") == "AF" ||
              elements[i].data("language") == "PD" ||
              elements[i].data("language") == "SBML"
            ) {
              checkType = false;
            }
          }

          validChange = checkType;
        }
      }
      if (validChange) {
        cy.undoRedo().do("changeMapType", {
          mapType: newMapType,
          callback: callback,
        });
        $(document).trigger("changeMapTypeFromMenu", [newMapType]);
      } else {
        $("#map-type").val(currentMapType);
        appUtilities.promptMapTypeView.render(
          "You cannot change a map with " +
            appUtilities.mapTypesToViewableText[currentMapType] +
            " content to a map of type " +
            appUtilities.mapTypesToViewableText[newMapType] +
            "!"
        );
      }

      $("#map-type").blur();
    });
    $(document).on("change", "#compound-padding", function (evt) {
      var newValue = Number($("#compound-padding").val());
      if (newValue < 0) {
        newValue = 0;
      }
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.compoundPadding.value = Number(newValue);
      appUtilities.setUserProfileProperty("generalProperties", "compoundPadding", self.params.compoundPadding.value);
      // var ur = cy.undoRedo();
      //var actions = [];
      //actions.push({name:"changeMenu", param:self.params.compoundPadding});
      //actions.push({name:"setCompoundPadding", param:self.params.compoundPadding});
      // ur.do("batch", actions);
      cy.undoRedo().do("changeMenu", self.params.compoundPadding);

      $("#compound-padding").blur();
    });

    $(document).on("change", "#arrow-scale", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.arrowScale.value = Number($("#arrow-scale").val());
      var ur = cy.undoRedo();
      var actions = [];
      actions.push({ name: "changeMenu", param: self.params.arrowScale });
      actions.push({
        name: "changeCss",
        param: {
          eles: cy.edges(),
          name: "arrow-scale",
          valueMap: self.params.arrowScale.value,
        },
      });
      appUtilities.setUserProfileProperty("generalProperties", "arrowScale", self.params.arrowScale.value);
      ur.do("batch", actions);
      $("#arrow-scale").blur();
    });

    $(document).on("change", "#allow-compound-node-resize", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.allowCompoundNodeResize.value = $(
        "#allow-compound-node-resize"
      ).prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "allowCompoundNodeResize", self.params.allowCompoundNodeResize.value);
      cy.undoRedo().do("changeMenu", self.params.allowCompoundNodeResize);
      $("#allow-compound-node-resize").blur();
    });

    $(document).on("change", "#infer-nesting-on-load", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.inferNestingOnLoad.value = $("#infer-nesting-on-load").prop(
        "checked"
      );
      appUtilities.setUserProfileProperty("generalProperties", "inferNestingOnLoad", self.params.inferNestingOnLoad.value);
      cy.undoRedo().do("changeMenu", self.params.inferNestingOnLoad);
      $("#infer-nesting-on-load").blur();
    });

    $(document).on("change", "#enable-ports", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.enablePorts.value = $("#enable-ports").prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "enablePorts", self.params.enablePorts.value);
      cy.undoRedo().do("changeMenu", self.params.enablePorts);
      $("#enable-ports").blur();
    });

    $(document).on("change", "#enable-entity-state-synchronization", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.enableEntityStateSynchronization.value = $("#enable-entity-state-synchronization").prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "enableEntityStateSynchronization", self.params.enableEntityStateSynchronization.value);
      cy.undoRedo().do("changeMenu", self.params.enableEntityStateSynchronization);
      $("#enable-entity-state-synchronization").blur();
    });

    $(document).on("change", "#enable-sif-topology-grouping", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();
      var chiseInstance = appUtilities.getActiveChiseInstance();
      // get current general properties for cy
      var currentGeneralProperties = appUtilities.getScratch(
        cy,
        "currentGeneralProperties"
      );
      var actions = [];

      self.params.enableSIFTopologyGrouping.value = $(
        "#enable-sif-topology-grouping"
      ).prop("checked");
      var apply = self.params.enableSIFTopologyGrouping.value;

      actions.push({
        name: "changeMenu",
        param: self.params.enableSIFTopologyGrouping,
      });
      if (chiseInstance.elementUtilities.mapType === "SIF") {
        actions.push({ name: "applySIFTopologyGrouping", param: { apply } });

        if (currentGeneralProperties.recalculateLayoutOnComplexityManagement) {
          var preferences = { randomize: false };
          var layoutOptions =
            appUtilities.layoutPropertiesView.getLayoutOptions(
              preferences,
              chiseInstance
            );

          var layoutParam = {
            options: layoutOptions,
          };

          actions.push({ name: "layout", param: layoutParam });
        }
      }
      appUtilities.setUserProfileProperty("generalProperties", "enableSIFTopologyGrouping", self.params.enableSIFTopologyGrouping.value);      
      cy.undoRedo().do("batch", actions);
      // cy.undoRedo().do("changeMenu", self.params.enableSIFTopologyGrouping);
      $("#enable-sif-topology-grouping").blur();
    });

    $(document).on("change", "#remember-directory-to-persist", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.rememberDirectoryToPersist.value = $("#remember-directory-to-persist").prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "rememberDirectoryToPersist", self.params.rememberDirectoryToPersist.value);      
      cy.undoRedo().do("changeMenu", self.params.rememberDirectoryToPersist);
      $("#remember-directory-to-persist").blur();
    });

    $(document).on("change", "#store-user-profile", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.storeUserProfile.value = $("#store-user-profile").prop("checked");

      // if storeUserProfile is checked save user profile else delete current user profile
      if (self.params.storeUserProfile.value) {
        appUtilities.setUserProfile();
      } else {
        appUtilities.removeUserProfile();
      }

      cy.undoRedo().do("changeMenu", self.params.storeUserProfile);
      $("#store-user-profile").blur();
    });

    $(document).on("change", "#boundary-snap-threshold", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.boundarySnapThreshold.value = Math.max(0, Number($("#boundary-snap-threshold").val()));
      appUtilities.setUserProfileProperty("generalProperties", "boundarySnapThreshold", self.params.boundarySnapThreshold.value);
      
      cy.undoRedo().do("changeMenu", self.params.boundarySnapThreshold);
      $("#boundary-snap-threshold").blur();
    });

    $(document).on("change", "#calculate-boundary-padding", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.calculateBoundaryPadding.value = $("#calculate-boundary-padding").prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "calculateBoundaryPadding", self.params.calculateBoundaryPadding.value);

      cy.undoRedo().do("changeMenu", self.params.calculateBoundaryPadding);
      $("#calculate-boundary-padding").blur();
    });

    $(document).on("change", "#highlight-thickness", function (evt) {
      var cy = appUtilities.getActiveCy();
      var viewUtilities = cy.viewUtilities("get");
      self.params.extraHighlightThickness.value = Number(
        $("#highlight-thickness").val()
      );
      self.params.highlightColor.value = $("#highlight-color").val();
      var extraHighlightThickness = self.params.extraHighlightThickness.value;
      var highlightColor = self.params.highlightColor.value;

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
      appUtilities.setUserProfileProperty("generalProperties", "extraHighlightThickness", self.params.extraHighlightThickness.value);      
      cy.undoRedo().do("changeMenu", self.params.extraHighlightThickness);
      $("#highlight-thickness").blur();
    });

    $(document).on("change", "#highlight-color", function (evt) {
      var cy = appUtilities.getActiveCy();
      var viewUtilities = cy.viewUtilities("get");
      self.params.extraHighlightThickness.value = Number(
        $("#highlight-thickness").val()
      );
      self.params.highlightColor.value = $("#highlight-color").val();
      var extraHighlightThickness = self.params.extraHighlightThickness.value;
      var highlightColor = self.params.highlightColor.value;
      highlightColor = appUtilities.makeNeonHSL(highlightColor);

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
      appUtilities.setUserProfileProperty("generalProperties", "highlightColor", self.params.highlightColor.value);      
      cy.undoRedo().do("changeMenu", self.params.highlightColor);
      $("#highlight-color").blur();
    });

    $(document).on("change", "#auto-remove-bends", function (evt) {
      var cy = appUtilities.getActiveCy();
      self.params.autoRemoveBends.value = $("#auto-remove-bends").prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "autoRemoveBends", self.params.autoRemoveBends.value);
      cy.undoRedo().do("changeMenu", self.params.autoRemoveBends);
      $("#auto-remove-bends").blur();
    });

    $(document).on("click", "#inspector-map-tab", function (evt) {
      var chiseInstance = appUtilities.getActiveChiseInstance();
      //document.getElementById('map-type').value = chiseInstance.getMapType() ? chiseInstance.getMapType() : "Unknown";
    });

    $(document).on("shown.bs.tab", "#inspector-map-tab", function (evt) {
      var chiseInstance = appUtilities.getActiveChiseInstance();
      if (chiseInstance.getMapType()) {
        document.getElementById("map-type").value = chiseInstance.getMapType();
      }
    });

    $(document).on("click", "#map-general-default-button", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      // delete user profile if exists
      if (appUtilities.hasUserProfile()) {
        appUtilities.removeUserProfile();
      }

      var ur = cy.undoRedo();
      var actions = [];

      self.params.allowCompoundNodeResize.value =
        appUtilities.defaultGeneralProperties.allowCompoundNodeResize;
      self.params.inferNestingOnLoad.value =
        appUtilities.defaultGeneralProperties.inferNestingOnLoad;
      self.params.enablePorts.value =
        appUtilities.defaultGeneralProperties.enablePorts;
      self.params.enableEntityStateSynchronization.value =
        appUtilities.defaultGeneralProperties.enableEntityStateSynchronization;
      self.params.enableSIFTopologyGrouping.value =
        appUtilities.defaultGeneralProperties.enableSIFTopologyGrouping;
      self.params.rememberDirectoryToPersist.value =
        appUtilities.defaultGeneralProperties.rememberDirectoryToPersist;
      self.params.storeUserProfile.value =
        appUtilities.defaultGeneralProperties.storeUserProfile;
      self.params.boundarySnapThreshold.value =
        appUtilities.defaultGeneralProperties.boundarySnapThreshold;
      self.params.calculateBoundaryPadding.value =
        appUtilities.defaultGeneralProperties.calculateBoundaryPadding;
      self.params.compoundPadding.value =
        appUtilities.defaultGeneralProperties.compoundPadding;
      self.params.autoRemoveBends.value =
        appUtilities.defaultGeneralProperties.autoRemoveBends;
      self.params.arrowScale.value =
        appUtilities.defaultGeneralProperties.arrowScale;
      self.params.extraHighlightThickness.value =
        appUtilities.defaultGeneralProperties.extraHighlightThickness;
      self.params.highlightColor.value =
        appUtilities.defaultGeneralProperties.highlightColor;
      actions.push({
        name: "changeMenu",
        param: self.params.allowCompoundNodeResize,
      });
      actions.push({
        name: "changeMenu",
        param: self.params.inferNestingOnLoad,
      });
      actions.push({ name: "changeMenu", param: self.params.enablePorts });
      actions.push({ name: "changeMenu", param: self.params.enableEntityStateSynchronization });
      actions.push({
        name: "changeMenu",
        param: self.params.enableSIFTopologyGrouping,
      });
      actions.push({ name: "changeMenu", param: self.params.rememberDirectoryToPersist });
      actions.push({ name: "changeMenu", param: self.params.storeUserProfile });
      actions.push({ name: "changeMenu", param: self.params.boundarySnapThreshold });
      actions.push({ name: "changeMenu", param: self.params.calculateBoundaryPadding });
      actions.push({
        name: "applySIFTopologyGrouping",
        param: { apply: self.params.enableSIFTopologyGrouping.value },
      });
      actions.push({ name: "changeMenu", param: self.params.compoundPadding });
      actions.push({ name: "changeMenu", param: self.params.autoRemoveBends });
      actions.push({ name: "changeMenu", param: self.params.arrowScale });
      actions.push({
        name: "changeCss",
        param: {
          eles: cy.edges(),
          name: "arrow-scale",
          valueMap: self.params.arrowScale.value,
        },
      });
      actions.push({
        name: "changeMenu",
        param: self.params.extraHighlightThickness,
      });
      actions.push({ name: "changeMenu", param: self.params.highlightColor });
      ur.do("batch", actions);
    });
  },
  render: function () {
    // use active cy instance
    var cy = appUtilities.getActiveCy();
    var chiseInstance = appUtilities.getActiveChiseInstance();
    // get current general properties for cy
    var currentGeneralProperties = appUtilities.getScratch(
      cy,
      "currentGeneralProperties"
    );
    
    // Apply user profile only on FIRST render of this tab (new tab creation),
    // not on every tab switch. This preserves per-tab settings independence.
    if (appUtilities.hasUserProfile() && !appUtilities.getScratch(cy, 'profileApplied') && cy.nodes().length === 0) {
      const userProfile = appUtilities.getUserProfile();

      currentGeneralProperties = Object.assign({}, currentGeneralProperties, userProfile.generalProperties);
      appUtilities.setScratch(cy, 'currentGeneralProperties', currentGeneralProperties);
      if (userProfile.layoutProperties) {
        var currentLayoutProperties = appUtilities.getScratch(cy, 'currentLayoutProperties');
        currentLayoutProperties = $.extend(true, {}, currentLayoutProperties, userProfile.layoutProperties);
        appUtilities.setScratch(cy, 'currentLayoutProperties', currentLayoutProperties);
      }
      appUtilities.setScratch(cy, 'profileApplied', true);

      cy.viewUtilities("get").changeHighlightStyle(
        0,
        { 'overlay-color': currentGeneralProperties.highlightColor, 'overlay-opacity': 0.4, 'overlay-padding': 3+currentGeneralProperties.extraHighlightThickness },
        { 'overlay-color': currentGeneralProperties.highlightColor, 'overlay-opacity': 0.4, 'overlay-padding': 3+currentGeneralProperties.extraHighlightThickness/2.0}
      );

      appUtilities.applyMapColorScheme(
        currentGeneralProperties.mapColorScheme,
        currentGeneralProperties.mapColorSchemeStyle,
        appUtilities.colorSchemeInspectorView
      );

      $(document).ready(function() {
        if (userProfile.simulationProperties) {
          $("#inspector-simulation-start").val(Number(userProfile.simulationProperties.simulationStart));
          $("#inspector-simulation-end").val(Number(userProfile.simulationProperties.simulationEnd));
          $("#inspector-simulation-step").val(Number(userProfile.simulationProperties.simulationStep));
        }
      });
      this.applyUpdate();
    } else if (currentGeneralProperties.storeUserProfile && !appUtilities.hasUserProfile()) {
      currentGeneralProperties.storeUserProfile = false;
      appUtilities.setScratch(cy, 'currentGeneralProperties', currentGeneralProperties);
    }

    // Mark this tab as initialized so the profile won't be re-applied on future renders.
    // This covers tabs created before "Store user profile" was checked.
    if (!appUtilities.getScratch(cy, 'profileApplied')) {
      appUtilities.setScratch(cy, 'profileApplied', true);
    }

    this.template = _.template($("#map-tab-general-template").html());
    this.$el.empty();
    this.$el.html(this.template(currentGeneralProperties));
    colorPickerUtils.bindPicker2Input("#highlight-color", function (evt) {
      $("#highlight-color").trigger("change");
    });
    $("#map-type").val(chiseInstance.elementUtilities.getMapType());
    return this;
  },
});


var MapTabLocalDBSettings = GeneralPropertiesParentView.extend({
  initialize: function(){
    var self = this;
    self.params = {};
    self.params.epnMatchingPercentage = {
      id: "epn-match",
      type: "range",
      property: "currentGeneralProperties.epnMatchingPercentage",
      update: self.applyUpdate,
    };
    self.params.processIncomingContribution = {
      id: "process-incoming",
      type: "range",
      property: "currentGeneralProperties.processIncomingContribution",
      update: self.applyUpdate,
    };
    self.params.processOutgoingContribution = {
      id: "process-outgoing",
      type: "range",
      property: "currentGeneralProperties.processOutgoingContribution",
      update: self.applyUpdate,
    };
    self.params.processAgentContribution = {
      id: "process-agent",
      type: "range",
      property: "currentGeneralProperties.processAgentContribution",
      update: self.applyUpdate,
    };
    self.params.overallProcessPercentage = {
      id: "process-agent",
      type: "range",
      property: "currentGeneralProperties.overallProcessPercentage",
      update: self.applyUpdate,
    };
    self.params.complexMatchPercentage = {
      id: "complex-match",
      type: "range",
      property: "currentGeneralProperties.complexMatchPercentage",
      update: self.applyUpdate,
    };
    self.params.simpleChemicalCloningThreshold={
      id: "simple_chemical_cloning",
      type: "number",
      property: "currentGeneralProperties.simpleChemicalCloningThreshold",
      update: self.applyUpdate,
    }
    self.params.allowSimpleChemicalCloning = {
      id: "simple_chemical_allow",
      type: "checkbox",
      property: "currentGeneralProperties.allowSimpleChemicalCloning",
      update: self.applyUpdate,
    };

    $(document).on("click", "#local-database-default-button", function (evt) {
      self.params.epnMatchingPercentage.value = 100;
      self.params.processIncomingContribution.value = 33;
      self.params.processOutgoingContribution.value = 33;
      self.params.processAgentContribution.value = 33;
      self.params.overallProcessPercentage.value = 100;
      self.params.complexMatchPercentage.value = 100;
      self.params.simpleChemicalCloningThreshold.value = 3;
      self.params.allowSimpleChemicalCloning.value =false;

      // Update the UI
      $("#epn-match").val(self.params.epnMatchingPercentage.value);
      document.getElementById('epn-match-value').innerHTML=self.params.epnMatchingPercentage.value;
      $("#process-incoming").val(self.params.processIncomingContribution.value);
      document.getElementById('process-incoming-contribution').innerHTML=self.params.processIncomingContribution.value;
      $("#process-outgoing").val(self.params.processOutgoingContribution.value);
      document.getElementById('process-outgoing-contribution').innerHTML=self.params.processOutgoingContribution.value;
      $("#process-agent").val(self.params.processAgentContribution.value);
      document.getElementById('process-agent-contribution').innerHTML=self.params.processAgentContribution.value;
      $("#process-overall").val(self.params.overallProcessPercentage.value);
      document.getElementById('process-match-value').innerHTML=self.params.overallProcessPercentage.value;
      $("#complex-match").val(self.params.complexMatchPercentage.value);
      document.getElementById('complex-match-value').innerHTML=self.params.complexMatchPercentage.value;
      $("#simple_chemical_cloning").val(self.params.simpleChemicalCloningThreshold.value);
      $("#simple_chemical_allow").prop("checked", self.params.allowSimpleChemicalCloning.value);
    });

    $(document).on("change", "#simple_chemical_allow", function (evt) {
      var cy = appUtilities.getActiveCy();
      const isChecked = $(this).prop("checked");
      $("#simple_chemical_cloning").prop("disabled", !isChecked);
      self.params.allowSimpleChemicalCloning.value = isChecked;
      var currentGP = appUtilities.getScratch(cy, 'currentGeneralProperties');
      if (currentGP.storeUserProfile) {
        appUtilities.setUserProfileProperty("generalProperties", "allowSimpleChemicalCloning", self.params.allowSimpleChemicalCloning.value);
      }
      cy.undoRedo().do(
          "changeMenu",
          self.params.allowSimpleChemicalCloning
      );
      self.applyUpdate();
    });


    $(document).on("change", "#epn-match", function (evt) {
      var cy = appUtilities.getActiveCy();
      self.params.epnMatchingPercentage.value = Number($("#epn-match").val());
      document.getElementById('epn-match-value').innerHTML=self.params.epnMatchingPercentage.value;
      var currentGP = appUtilities.getScratch(cy, 'currentGeneralProperties');
      if (currentGP.storeUserProfile) {
        appUtilities.setUserProfileProperty("generalProperties", "epnMatchingPercentage", self.params.epnMatchingPercentage.value);
      }
      cy.undoRedo().do(
          "changeMenu",
          self.params.epnMatchingPercentage
      );
      self.applyUpdate();
    });
    $(document).on("change", "#process-incoming", function (evt) {
      var cy = appUtilities.getActiveCy();
      self.params.processIncomingContribution.value = Number($("#process-incoming").val());
      document.getElementById('process-incoming-contribution').innerHTML=self.params.processIncomingContribution.value;
      var currentGP = appUtilities.getScratch(cy, 'currentGeneralProperties');
      if (currentGP.storeUserProfile) {
        appUtilities.setUserProfileProperty("generalProperties", "processIncomingContribution", self.params.processIncomingContribution.value);
      }
      cy.undoRedo().do(
          "changeMenu",
          self.params.processIncomingContribution
      );
      self.applyUpdate();
    });
    $(document).on("change", "#process-outgoing", function (evt) {
      var cy = appUtilities.getActiveCy();
      self.params.processOutgoingContribution.value = Number($("#process-outgoing").val());
      document.getElementById('process-outgoing-contribution').innerHTML=self.params.processOutgoingContribution.value;
      var currentGP = appUtilities.getScratch(cy, 'currentGeneralProperties');
      if (currentGP.storeUserProfile) {
        appUtilities.setUserProfileProperty("generalProperties", "processOutgoingContribution", self.params.processOutgoingContribution.value);
      }
      cy.undoRedo().do(
          "changeMenu",
          self.params.processOutgoingContribution
      );
      self.applyUpdate();
    });
    $(document).on("change", "#process-agent", function (evt) {
      var cy = appUtilities.getActiveCy();
      self.params.processAgentContribution.value = Number($("#process-agent").val());
      document.getElementById('process-agent-contribution').innerHTML=self.params.processAgentContribution.value;
      var currentGP = appUtilities.getScratch(cy, 'currentGeneralProperties');
      if (currentGP.storeUserProfile) {
        appUtilities.setUserProfileProperty("generalProperties", "processAgentContribution", self.params.processAgentContribution.value);
      }
      cy.undoRedo().do(
          "changeMenu",
          self.params.processAgentContribution
      );
      self.applyUpdate();
    });
    $(document).on("change", "#process-overall", function (evt) {
      var cy = appUtilities.getActiveCy();
      self.params.overallProcessPercentage.value = Number($("#process-overall").val());
      document.getElementById('process-match-value').innerHTML=self.params.overallProcessPercentage.value;
      var currentGP = appUtilities.getScratch(cy, 'currentGeneralProperties');
      if (currentGP.storeUserProfile) {
        appUtilities.setUserProfileProperty("generalProperties", "overallProcessPercentage", self.params.overallProcessPercentage.value);
      }
      cy.undoRedo().do(
          "changeMenu",
          self.params.overallProcessPercentage
      );
      self.applyUpdate();
    });
    $(document).on("change", "#complex-match", function (evt) {
      var cy = appUtilities.getActiveCy();
      self.params.complexMatchPercentage.value = Number($("#complex-match").val());
      document.getElementById('complex-match-value').innerHTML=self.params.complexMatchPercentage.value;
      var currentGP = appUtilities.getScratch(cy, 'currentGeneralProperties');
      if (currentGP.storeUserProfile) {
        appUtilities.setUserProfileProperty("generalProperties", "complexMatchPercentage", self.params.complexMatchPercentage.value);
      }
      cy.undoRedo().do(
          "changeMenu",
          self.params.complexMatchPercentage
      );
      self.applyUpdate();
    });

    $(document).on("change", "#simple_chemical_cloning", function (evt) {
      var cy = appUtilities.getActiveCy();
      let value = Number(evt.target.value);
      if(value < 1){
        value = 1;
      }
      self.params.simpleChemicalCloningThreshold.value = value;
      document.getElementById('simple_chemical_cloning').value = self.params.simpleChemicalCloningThreshold.value;
      var currentGP = appUtilities.getScratch(cy, 'currentGeneralProperties');
      if (currentGP.storeUserProfile) {
        appUtilities.setUserProfileProperty("generalProperties", "simpleChemicalCloningThreshold", self.params.simpleChemicalCloningThreshold.value);
      }
      cy.undoRedo().do(
          "changeMenu",
          self.params.simpleChemicalCloningThreshold
      );
      self.applyUpdate();
    });      
  },

  render: function () {
    // use the active cy instance
    var cy = appUtilities.getActiveCy();

    // get current general properties of cy
    var currentGeneralProperties = appUtilities.getScratch(
      cy,
      "currentGeneralProperties"
    );

    this.template = _.template($("#map-tab-local-db-template").html());
    this.$el.empty();
    this.$el.html(this.template(currentGeneralProperties));
    return this;
  },
});

// inherit from GeneralPropertiesParentView
var MapTabLabelPanel = GeneralPropertiesParentView.extend({
  initialize: function () {
    var self = this;
    // initialize undo-redo parameters
    self.params = {};
    self.params.dynamicLabelSize = {
      id: "dynamic-label-size-select",
      type: "select",
      property: "currentGeneralProperties.dynamicLabelSize",
    };

    self.params.showComplexName = {
      id: "show-complex-name",
      type: "checkbox",
      property: "currentGeneralProperties.showComplexName",
      update: self.applyUpdate,
    };

    self.params.adjustNodeLabelFontSizeAutomatically = {
      id: "adjust-node-label-font-size-automatically",
      type: "checkbox",
      property: "currentGeneralProperties.adjustNodeLabelFontSizeAutomatically",
    };

    self.params.fitLabelsToNodes = {
      id: "fit-labels-to-nodes",
      type: "checkbox",
      property: "currentGeneralProperties.fitLabelsToNodes",
    };

    self.params.fitLabelsToInfoboxes = {
      id: "fit-labels-to-infoboxes",
      type: "checkbox",
      property: "currentGeneralProperties.fitLabelsToInfoboxes",
    };

    $(document).on(
      "change",
      'select[name="dynamic-label-size"]',
      function (evt) {
        // use active cy instance
        var cy = appUtilities.getActiveCy();

        self.params.dynamicLabelSize.value = $("#dynamic-label-size-select option:selected").val();
        appUtilities.setUserProfileProperty("generalProperties", "dynamicLabelSize", self.params.dynamicLabelSize.value);        
        cy.undoRedo().do("changeMenu", self.params.dynamicLabelSize);
        $("#dynamic-label-size-select").blur();
        self.applyUpdate();
      }
    );

    $(document).on("change", "#show-complex-name", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.showComplexName.value = $("#show-complex-name").prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "showComplexName", self.params.showComplexName.value);        
      cy.undoRedo().do("changeMenu", self.params.showComplexName);
      $("#show-complex-name").blur();
    });

    $(document).on(
      "change",
      "#adjust-node-label-font-size-automatically",
      function (evt) {
        
        // use active cy instance
        var cy = appUtilities.getActiveCy();
        // get current general properties of cy
        var currentGeneralProperties = appUtilities.getScratch(
          cy,
          "currentGeneralProperties"
        );
        self.params.adjustNodeLabelFontSizeAutomatically.value = $("#adjust-node-label-font-size-automatically").prop("checked");
        appUtilities.setUserProfileProperty("generalProperties", "adjustNodeLabelFontSizeAutomatically", self.params.adjustNodeLabelFontSizeAutomatically.value);        
        currentGeneralProperties = appUtilities.getScratch(
          cy,
          "currentGeneralProperties"
        );
        cy.undoRedo().do(
          "changeMenu",
          self.params.adjustNodeLabelFontSizeAutomatically
        );
        $("#adjust-node-label-font-size-automatically").blur();
        self.applyUpdate();
      }
    );

    $(document).on("change", "#fit-labels-to-nodes", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.fitLabelsToNodes.value = $("#fit-labels-to-nodes").prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "fitLabelsToNodes", self.params.fitLabelsToNodes.value);        
      cy.undoRedo().do("changeMenu", self.params.fitLabelsToNodes);
      $("#fit-labels-to-nodes").blur();
      self.applyUpdate();
    });

    $(document).on("change", "#fit-labels-to-infoboxes", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.fitLabelsToInfoboxes.value = $("#fit-labels-to-infoboxes").prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "fitLabelsToInfoboxes", self.params.fitLabelsToInfoboxes.value);        
      cy.undoRedo().do("changeMenu", self.params.fitLabelsToInfoboxes);
      $("#fit-labels-to-infoboxes").blur();
      self.applyUpdate();
    });
    $(document).on("click", "#map-label-default-button", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      var ur = cy.undoRedo();
      var actions = [];
      self.params.dynamicLabelSize.value =
        appUtilities.defaultGeneralProperties.dynamicLabelSize;
      self.params.adjustNodeLabelFontSizeAutomatically.value =
        appUtilities.defaultGeneralProperties.adjustNodeLabelFontSizeAutomatically;
      self.params.fitLabelsToNodes.value =
        appUtilities.defaultGeneralProperties.fitLabelsToNodes;
      self.params.fitLabelsToInfoboxes.value =
        appUtilities.defaultGeneralProperties.fitLabelsToInfoboxes;
      self.params.showComplexName.value =
        appUtilities.defaultGeneralProperties.showComplexName;
      
      if (appUtilities.hasUserProfile()) {
        appUtilities.setUserProfileProperty("generalProperties", "dynamicLabelSize", self.params.dynamicLabelSize.value);
        appUtilities.setUserProfileProperty("generalProperties", "adjustNodeLabelFontSizeAutomatically", self.params.adjustNodeLabelFontSizeAutomatically.value);
        appUtilities.setUserProfileProperty("generalProperties", "fitLabelsToNodes", self.params.fitLabelsToNodes.value);
        appUtilities.setUserProfileProperty("generalProperties", "fitLabelsToInfoboxes", self.params.fitLabelsToInfoboxes.value);
        appUtilities.setUserProfileProperty("generalProperties", "showComplexName", self.params.showComplexName.value);
      }

      actions.push({ name: "changeMenu", param: self.params.dynamicLabelSize });
      actions.push({
        name: "changeMenu",
        param: self.params.adjustNodeLabelFontSizeAutomatically,
      });
      actions.push({ name: "changeMenu", param: self.params.fitLabelsToNodes });
      actions.push({
        name: "changeMenu",
        param: self.params.fitLabelsToInfoboxes,
      });
      actions.push({ name: "changeMenu", param: self.params.showComplexName });
      ur.do("batch", actions);
    });
  },
  render: function () {
    // use the active cy instance
    var cy = appUtilities.getActiveCy();

    // get current general properties of cy
    var currentGeneralProperties = appUtilities.getScratch(
      cy,
      "currentGeneralProperties"
    );

    this.template = _.template($("#map-tab-label-template").html());
    this.$el.empty();
    this.$el.html(this.template(currentGeneralProperties));
    return this;
  },
});

// inherit from GeneralPropertiesParentView
var MapTabRearrangementPanel = GeneralPropertiesParentView.extend({
  initialize: function () {
    var self = this;
    // initialize undo-redo parameters
    self.params = {};
    self.params.recalculateLayoutOnComplexityManagement = {
      id: "recalculate-layout-on-complexity-management",
      type: "checkbox",
      property:
        "currentGeneralProperties.recalculateLayoutOnComplexityManagement",
    };

    self.params.rearrangeOnComplexityManagement = {
      id: "rearrange-on-complexity-management",
      type: "checkbox",
      property: "currentGeneralProperties.rearrangeOnComplexityManagement",
    };

    self.params.keepBendPointPositionsFixed = {
      id: "keep-bend-point-positions-fixed",
      type: "checkbox",
      property: "currentGeneralProperties.keepBendPointPositionsFixed",
    };

    self.params.animateOnDrawingChanges = {
      id: "animate-on-drawing-changes",
      type: "checkbox",
      property: "currentGeneralProperties.animateOnDrawingChanges",
    };

    self.params.layoutStyle = {
      id: "layout-style",
      type: "select",
      property: "currentLayoutProperties.layoutStyle",
      update: function () {
        var cy = appUtilities.getActiveCy();
        var lp = appUtilities.getScratch(cy, "currentLayoutProperties");
        var val = $("#layout-style").val();
        if (lp) {
          lp.name = val === "orthogonal" ? "orse" : "fcose";
        }
        self.updateLayoutStyleInputs();
        $(document).trigger("saveLayout", cy);
      }
    };

    self.params.tile = {
      id: "tile",
      type: "checkbox",
      property: "currentLayoutProperties.tile",
    };

    self.params.packComponents = {
      id: "pack-components",
      type: "checkbox",
      property: "currentLayoutProperties.packComponents",
    };

    self.params.incremental = {
      id: "incremental",
      type: "checkbox",
      property: "currentLayoutProperties.incremental",
      update: function () {
        var cy = appUtilities.getActiveCy();
        var lp = appUtilities.getScratch(cy, "currentLayoutProperties");
        if (lp) {
          lp.randomize = !$("#incremental").prop("checked");
        }
      }
    };

    self.params.improveFlow = {
      id: "improve-flow",
      type: "checkbox",
      property: "currentLayoutProperties.improveFlow",
    };

    self.params.orseQuasiOrthogonal = {
      id: "orse-quasi-orthogonal",
      type: "checkbox",
      property: "currentLayoutProperties.orse.quasiOrthogonal",
    };

    self.params.orseCompaction = {
      id: "orse-compaction",
      type: "checkbox",
      property: "currentLayoutProperties.orse.compaction",
    };

    var numberInputs = [
      { id: "node-repulsion", key: "nodeRepulsion", prop: "currentLayoutProperties.nodeRepulsion", userProp: "nodeRepulsion" },
      { id: "ideal-edge-length", key: "idealEdgeLength", prop: "currentLayoutProperties.idealEdgeLength", userProp: "idealEdgeLength" },
      { id: "edge-elasticity", key: "edgeElasticity", prop: "currentLayoutProperties.edgeElasticity", userProp: "edgeElasticity" },
      { id: "nesting-factor", key: "nestingFactor", prop: "currentLayoutProperties.nestingFactor", userProp: "nestingFactor" },
      { id: "gravity", key: "gravity", prop: "currentLayoutProperties.gravity", userProp: "gravity" },
      { id: "gravity-range", key: "gravityRange", prop: "currentLayoutProperties.gravityRange", userProp: "gravityRange" },
      { id: "gravity-compound", key: "gravityCompound", prop: "currentLayoutProperties.gravityCompound", userProp: "gravityCompound" },
      { id: "gravity-range-compound", key: "gravityRangeCompound", prop: "currentLayoutProperties.gravityRangeCompound", userProp: "gravityRangeCompound" },
      { id: "num-iter", key: "numIter", prop: "currentLayoutProperties.numIter", userProp: "numIter" },
      { id: "tiling-padding-vertical", key: "tilingPaddingVertical", prop: "currentLayoutProperties.tilingPaddingVertical", userProp: "tilingPaddingVertical" },
      { id: "tiling-padding-horizontal", key: "tilingPaddingHorizontal", prop: "currentLayoutProperties.tilingPaddingHorizontal", userProp: "tilingPaddingHorizontal" },
      { id: "incremental-cooling-factor", key: "incrementalCoolingFactor", prop: "currentLayoutProperties.initialEnergyOnIncremental", userProp: "initialEnergyOnIncremental" },
      { id: "orse-node-repulsion", key: "orseNodeRepulsion", prop: "currentLayoutProperties.orse.nodeRepulsion", userProp: "orse.nodeRepulsion" },
      { id: "orse-ideal-edge-length", key: "orseIdealEdgeLength", prop: "currentLayoutProperties.orse.idealEdgeLength", userProp: "orse.idealEdgeLength" },
      { id: "orse-edge-elasticity", key: "orseEdgeElasticity", prop: "currentLayoutProperties.orse.edgeElasticity", userProp: "orse.edgeElasticity" },
      { id: "orse-max-iterations", key: "orseMaxIterations", prop: "currentLayoutProperties.orse.maxIterations", userProp: "orse.maxIterations" },
      { id: "orse-initial-cooling-factor", key: "orseInitialCoolingFactor", prop: "currentLayoutProperties.orse.initialCoolingFactor", userProp: "orse.initialCoolingFactor" },
      { id: "orse-orth-interval", key: "orseOrthInterval", prop: "currentLayoutProperties.orse.orthogonalizationInterval", userProp: "orse.orthogonalizationInterval" },
      { id: "orse-orth-threshold", key: "orseOrthThreshold", prop: "currentLayoutProperties.orse.orthogonalityThresholdDeg", userProp: "orse.orthogonalityThresholdDeg" },
      { id: "orse-orth-increment", key: "orseOrthIncrement", prop: "currentLayoutProperties.orse.thresholdIncrementDeg", userProp: "orse.thresholdIncrementDeg" },
      { id: "orse-edge-separation", key: "orseEdgeSeparation", prop: "currentLayoutProperties.orse.edgeSeparation", userProp: "orse.edgeSeparation" }
    ];
    self.numberInputs = numberInputs;

    numberInputs.forEach(function (item) {
      self.params[item.key] = {
        id: item.id,
        type: "text",
        property: item.prop
      };

      $(document).on("change", "#" + item.id, function (evt) {
        var cy = appUtilities.getActiveCy();
        var val = Number($("#" + item.id).val());
        self.params[item.key].value = val;
        appUtilities.setUserProfileProperty("layoutProperties", item.userProp, val);
        cy.undoRedo().do("changeMenu", self.params[item.key]);
        $("#" + item.id).blur();
      });
    });

    $(document).on(
      "change",
      "#recalculate-layout-on-complexity-management",
      function (evt) {
        // use active cy instance
        var cy = appUtilities.getActiveCy();

        self.params.recalculateLayoutOnComplexityManagement.value = $(
          "#recalculate-layout-on-complexity-management"
        ).prop("checked");
        appUtilities.setUserProfileProperty("generalProperties", "recalculateLayoutOnComplexityManagement", self.params.recalculateLayoutOnComplexityManagement.value);        
        cy.undoRedo().do(
          "changeMenu",
          self.params.recalculateLayoutOnComplexityManagement
        );
        $("#recalculate-layout-on-complexity-management").blur();
      }
    );

    $(document).on(
      "change",
      "#rearrange-on-complexity-management",
      function (evt) {
        // use active cy instance
        var cy = appUtilities.getActiveCy();

        self.params.rearrangeOnComplexityManagement.value = $(
          "#rearrange-on-complexity-management"
        ).prop("checked");
        appUtilities.setUserProfileProperty("generalProperties", "rearrangeOnComplexityManagement", self.params.rearrangeOnComplexityManagement.value);        
        cy.undoRedo().do(
          "changeMenu",
          self.params.rearrangeOnComplexityManagement
        );
        $("#rearrange-on-complexity-management").blur();
      }
    );

    $(document).on(
      "change",
      "#keep-bend-point-positions-fixed",
      function (evt) {
        // use active cy instance
        var cy = appUtilities.getActiveCy();

        self.params.keepBendPointPositionsFixed.value = $(
          "#keep-bend-point-positions-fixed"
        ).prop("checked");
        appUtilities.setUserProfileProperty("generalProperties", "keepBendPointPositionsFixed", self.params.keepBendPointPositionsFixed.value);
        cy.undoRedo().do(
          "changeMenu",
          self.params.keepBendPointPositionsFixed
        );
        $("#keep-bend-point-positions-fixed").blur();
      }
    );

    $(document).on("change", "#animate-on-drawing-changes", function (evt) {
      // use active cy instance
      var cy = appUtilities.getActiveCy();

      self.params.animateOnDrawingChanges.value = $(
        "#animate-on-drawing-changes"
      ).prop("checked");
      appUtilities.setUserProfileProperty("generalProperties", "animateOnDrawingChanges", self.params.animateOnDrawingChanges.value);        
      cy.undoRedo().do("changeMenu", self.params.animateOnDrawingChanges);
      $("#animate-on-drawing-changes").blur();
    });

    $(document).on("change", "#layout-style", function (evt) {
      var cy = appUtilities.getActiveCy();
      var val = $("#layout-style").val();
      self.params.layoutStyle.value = val;
      var lp = appUtilities.getScratch(cy, "currentLayoutProperties");
      if (lp) {
        lp.name = val === "orthogonal" ? "orse" : "fcose";
      }
      appUtilities.setUserProfileProperty("layoutProperties", "layoutStyle", val);
      appUtilities.setUserProfileProperty("layoutProperties", "name", val === "orthogonal" ? "orse" : "fcose");
      cy.undoRedo().do("changeMenu", self.params.layoutStyle);
      self.updateLayoutStyleInputs();
      $(document).trigger("saveLayout", cy);
      $("#layout-style").blur();
    });

    $(document).on("change", "#tile", function (evt) {
      var cy = appUtilities.getActiveCy();
      var checked = $("#tile").prop("checked");
      self.params.tile.value = checked;
      appUtilities.setUserProfileProperty("layoutProperties", "tile", checked);
      cy.undoRedo().do("changeMenu", self.params.tile);
      $("#tile").blur();
    });

    $(document).on("change", "#pack-components", function (evt) {
      var cy = appUtilities.getActiveCy();
      var checked = $("#pack-components").prop("checked");
      self.params.packComponents.value = checked;
      appUtilities.setUserProfileProperty("layoutProperties", "packComponents", checked);
      cy.undoRedo().do("changeMenu", self.params.packComponents);
      $("#pack-components").blur();
    });

    $(document).on("change", "#incremental", function (evt) {
      var cy = appUtilities.getActiveCy();
      var checked = $("#incremental").prop("checked");
      self.params.incremental.value = checked;
      var lp = appUtilities.getScratch(cy, "currentLayoutProperties");
      if (lp) {
        lp.randomize = !checked;
      }
      appUtilities.setUserProfileProperty("layoutProperties", "incremental", checked);
      appUtilities.setUserProfileProperty("layoutProperties", "randomize", !checked);
      cy.undoRedo().do("changeMenu", self.params.incremental);
      $("#incremental").blur();
    });

    $(document).on("change", "#improve-flow", function (evt) {
      var cy = appUtilities.getActiveCy();
      var checked = $("#improve-flow").prop("checked");
      self.params.improveFlow.value = checked;
      appUtilities.setUserProfileProperty("layoutProperties", "improveFlow", checked);
      cy.undoRedo().do("changeMenu", self.params.improveFlow);
      $("#improve-flow").blur();
    });

    $(document).on("change", "#orse-quasi-orthogonal", function (evt) {
      var cy = appUtilities.getActiveCy();
      var checked = $("#orse-quasi-orthogonal").prop("checked");
      self.params.orseQuasiOrthogonal.value = checked;
      appUtilities.setUserProfileProperty("layoutProperties", "orse.quasiOrthogonal", checked);
      cy.undoRedo().do("changeMenu", self.params.orseQuasiOrthogonal);
      $("#orse-quasi-orthogonal").blur();
    });

    $(document).on("change", "#orse-compaction", function (evt) {
      var cy = appUtilities.getActiveCy();
      var checked = $("#orse-compaction").prop("checked");
      self.params.orseCompaction.value = checked;
      appUtilities.setUserProfileProperty("layoutProperties", "orse.compaction", checked);
      cy.undoRedo().do("changeMenu", self.params.orseCompaction);
      $("#orse-compaction").blur();
    });

    $(document).on(
      "click",
      "#map-rearrangement-default-button",
      function (evt) {
        // use active cy instance
        var cy = appUtilities.getActiveCy();

        var ur = cy.undoRedo();
        var actions = [];
        self.params.recalculateLayoutOnComplexityManagement.value =
          appUtilities.defaultGeneralProperties.recalculateLayoutOnComplexityManagement;
        self.params.rearrangeOnComplexityManagement.value =
          appUtilities.defaultGeneralProperties.rearrangeOnComplexityManagement;
        self.params.keepBendPointPositionsFixed.value =
          appUtilities.defaultGeneralProperties.keepBendPointPositionsFixed;
        self.params.animateOnDrawingChanges.value =
          appUtilities.defaultGeneralProperties.animateOnDrawingChanges;
        
        actions.push({
          name: "changeMenu",
          param: self.params.recalculateLayoutOnComplexityManagement,
        });
        actions.push({
          name: "changeMenu",
          param: self.params.rearrangeOnComplexityManagement,
        });
        actions.push({
          name: "changeMenu",
          param: self.params.keepBendPointPositionsFixed,
        });
        actions.push({
          name: "changeMenu",
          param: self.params.animateOnDrawingChanges,
        });

        self.params.layoutStyle.value = appUtilities.defaultLayoutProperties.layoutStyle;
        actions.push({ name: "changeMenu", param: self.params.layoutStyle });

        numberInputs.forEach(function (item) {
          var defVal;
          if (item.userProp.indexOf("orse.") === 0) {
            var subProp = item.userProp.split(".")[1];
            defVal = appUtilities.defaultLayoutProperties.orse[subProp];
          } else {
            defVal = appUtilities.defaultLayoutProperties[item.userProp];
          }
          self.params[item.key].value = defVal;
          actions.push({ name: "changeMenu", param: self.params[item.key] });
        });

        self.params.tile.value = appUtilities.defaultLayoutProperties.tile;
        actions.push({ name: "changeMenu", param: self.params.tile });

        self.params.packComponents.value = appUtilities.defaultLayoutProperties.packComponents;
        actions.push({ name: "changeMenu", param: self.params.packComponents });

        self.params.incremental.value = !appUtilities.defaultLayoutProperties.randomize;
        actions.push({ name: "changeMenu", param: self.params.incremental });

        self.params.improveFlow.value = appUtilities.defaultLayoutProperties.improveFlow;
        actions.push({ name: "changeMenu", param: self.params.improveFlow });

        self.params.orseQuasiOrthogonal.value = appUtilities.defaultLayoutProperties.orse.quasiOrthogonal;
        actions.push({ name: "changeMenu", param: self.params.orseQuasiOrthogonal });

        self.params.orseCompaction.value = appUtilities.defaultLayoutProperties.orse.compaction;
        actions.push({ name: "changeMenu", param: self.params.orseCompaction });

        if (appUtilities.hasUserProfile()) {
          appUtilities.setUserProfileProperty("generalProperties", "recalculateLayoutOnComplexityManagement", self.params.recalculateLayoutOnComplexityManagement.value);
          appUtilities.setUserProfileProperty("generalProperties", "rearrangeOnComplexityManagement", self.params.rearrangeOnComplexityManagement.value);
          appUtilities.setUserProfileProperty("generalProperties", "keepBendPointPositionsFixed", self.params.keepBendPointPositionsFixed.value);
          appUtilities.setUserProfileProperty("generalProperties", "animateOnDrawingChanges", self.params.animateOnDrawingChanges.value);

          var defLayout = $.extend(true, {}, appUtilities.defaultLayoutProperties);
          delete defLayout.boundaryNodeConstraint;
          defLayout.incremental = !defLayout.randomize;
          var userProfile = appUtilities.getUserProfile();
          userProfile.layoutProperties = defLayout;
          localStorage.setItem("userProfile", JSON.stringify(userProfile));
        }
        ur.do("batch", actions);
        var currentLayoutProperties = appUtilities.getScratch(cy, "currentLayoutProperties");
        if (currentLayoutProperties) {
          currentLayoutProperties.name = appUtilities.defaultLayoutProperties.name;
          currentLayoutProperties.randomize = appUtilities.defaultLayoutProperties.randomize;
        }
        self.updateLayoutStyleInputs();
        $(document).trigger("saveLayout", cy);
      }
    );
  },
  updateLayoutStyleInputs: function () {
    var selectedStyle = $("#layout-style").val();
    var isOrthogonal = selectedStyle === "orthogonal";

    $("#map-tab-rearrangement-container")
      .find(".force-directed-layout-setting")
      .toggle(!isOrthogonal)
      .find("input, select, textarea")
      .prop("disabled", isOrthogonal);

    $("#map-tab-rearrangement-container")
      .find(".orthogonal-layout-setting")
      .toggle(isOrthogonal)
      .find("input, select, textarea")
      .prop("disabled", !isOrthogonal);
  },
  render: function () {
    // use the active cy instance
    var cy = appUtilities.getActiveCy();

    // get current general properties of cy
    var currentGeneralProperties = appUtilities.getScratch(
      cy,
      "currentGeneralProperties"
    );

    var currentLayoutProperties = appUtilities.getScratch(
      cy,
      "currentLayoutProperties"
    );

    if (currentLayoutProperties && currentLayoutProperties.incremental === undefined) {
      currentLayoutProperties.incremental = !currentLayoutProperties.randomize;
    }

    var mergedProps = $.extend({}, currentGeneralProperties, currentLayoutProperties);

    this.template = _.template($("#map-tab-rearrangement-template").html());
    this.$el.empty();
    this.$el.html(this.template(mergedProps));
    this.updateLayoutStyleInputs();

    return this;
  },
});

//The render functions for the experimental panel
var experimentTabPanel = GeneralPropertiesParentView.extend({
  initialize: function () {
    var self = this;
    self.params = {};
    self.params.experimentDescription = {
      id: "map-experiment",
      type: "text",
      property: "currentGeneralProperties.experimentDescription",
    };

    $(document).on("click", "#load-exp-data-util", function (evt) {
      $("#overlay-data").trigger("click");
    });

    $(document).on(
      "click",
      "#experiment-remove-all, #experiment-data-remove-all",
      function (evt) {
        var cy = appUtilities.getActiveCy();
        var param = { self };
        cy.undoRedo().do("updateRemoveAll", param);
        self.render();
      }
    );

    $(document).on(
      "click",
      "#experiment-hide-all, #experiment-data-hide-all",
      function (evt) {
        var chiseInstance = appUtilities.getActiveChiseInstance();
        var cy = appUtilities.getActiveCy();
        var params = {};
        params.self = self;
        if (evt.target.value == "true") {
          cy.undoRedo().do("hideAll", params);
        } else {
          cy.undoRedo().do("unhideAll", params);
        }
      }
    );

    // Make the DIV element draggable https://www.w3schools.com/howto/howto_js_draggable.asp
    function makeElementDraggable(elmnt) {
      var pos1 = 0,
        pos2 = 0,
        pos3 = 0,
        pos4 = 0;
      if (document.getElementById(elmnt.id + "-header")) {
        // if present, the header is where you move the DIV from:
        document.getElementById(elmnt.id + "-header").onmousedown =
          dragMouseDown;
      } else {
        // otherwise, move the DIV from anywhere inside the DIV:
        elmnt.onmousedown = dragMouseDown;
      }

      function dragMouseDown(e) {
        e = e || window.event;
        e.preventDefault();
        // get the mouse cursor position at startup:
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        // call a function whenever the cursor moves:
        document.onmousemove = elementDrag;
      }

      function elementDrag(e) {
        e = e || window.event;
        e.preventDefault();
        // calculate the new cursor position:
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        // set the element's new position:
        elmnt.style.top = elmnt.offsetTop - pos2 + "px";
        elmnt.style.left = elmnt.offsetLeft - pos1 + "px";
      }

      function closeDragElement() {
        // stop moving when mouse button is released:
        document.onmouseup = null;
        document.onmousemove = null;
      }
    }

    $(document).on("click", "#show-experiment-data-as-table", function () {
      var divId = "draggable-exp-data-div";

      if ($("#" + divId).is(":visible")) {
        return;
      }
      var chiseInstance = appUtilities.getActiveChiseInstance();
      var data = chiseInstance.getExperimentalData().parsedDataMap;
      makeElementDraggable(document.getElementById(divId));
      $("#" + divId).show();
      fillTable4ExpData(document.getElementById("map-exp-table"), data);

      $(document).off("keyup", "#search-exp-table");
      $(document).on(
        "keyup",
        "#search-exp-table",
        _.debounce(function () {
          searchTable(
            document.getElementById("map-exp-table"),
            $("#search-exp-table").val()
          );
        }, 250)
      );
    });

    $(document).on("click", "#close-experiment-data-as-table", function () {
      $("#draggable-exp-data-div").hide();
    });

    function fillTable4ExpData(elem, data) {
      var headers = ["Node"];
      var fileNames = {};
      var experiments = {};
      var s = "";

      for (var node in data) {
        for (var exp in data[node]) {
          experiments[exp] = true;
        }
      }

      for (var h in experiments) {
        var arr = h.split("?");
        if (!fileNames[arr[0]]) {
          fileNames[arr[0]] = 1; // for colspan
        } else {
          fileNames[arr[0]] += 1; // for colspan
        }
        headers.push(arr[arr.length - 1]);
      }

      // insert file names as "headers" of html table
      s += '<tr><th style="border: 0px;"></th>';
      for (let i in fileNames) {
        s += `<th class="text-center" style="border: 0px;" colspan="${fileNames[i]}">${i}</td>`;
      }
      s += "</tr>";

      s += "<tr>";
      for (let i = 0; i < headers.length; i++) {
        var centerer = "";
        if (i > 0) {
          centerer = 'class="text-center"';
        }
        s += `<th id="sortable-table-header-${i}" style="cursor: pointer;" title="sort" ${centerer}>${headers[i]}</th>`;
      }
      s += "</tr>";

      // insert table columns
      var nodeCnt = 0;
      var nodeLabels = [];
      for (var node in data) {
        nodeLabels.push(node);
        s += `<tr id="hoverable-table-row-${nodeCnt++}"><td>${node}</td>`;
        for (var exp in experiments) {
          s += `<td class="text-center">${data[node][exp] || "-"}</td>`;
        }
        s += "</tr>";
      }
      elem.innerHTML = s;
      var tableInitialOrderHtml = s;
      var tableOrdering = "initialOrder";
      // change `let i` to `var i` to see the difference
      for (let i = 0; i < headers.length; i++) {
        $(document).off("click", "#sortable-table-header-" + i);
        $(document).on("click", "#sortable-table-header-" + i, function () {
          if (tableOrdering === "initialOrder") {
            sortTable(document.getElementById("map-exp-table"), i, "asc");
            tableOrdering = "ascendingOrder";
          } else if (tableOrdering === "ascendingOrder") {
            sortTable(document.getElementById("map-exp-table"), i, "desc");
            tableOrdering = "descendingOrder";
          } else if (tableOrdering === "descendingOrder") {
            elem.innerHTML = tableInitialOrderHtml;
            tableOrdering = "initialOrder";
          }
        });
      }

      for (let i = 0; i < nodeCnt; i++) {
        $(document).off("mouseenter", "#hoverable-table-row-" + i);
        $(document).off("mouseleave", "#hoverable-table-row-" + i);
        $(document).on("mouseenter", "#hoverable-table-row-" + i, () => {
          var cy = appUtilities.getActiveCy();
          var vu = cy.viewUtilities("get");
          var eles = cy.nodes().filter((x) => x.data("label") == nodeLabels[i]);
          vu.highlight(eles, 2);
        });
        $(document).on("mouseleave", "#hoverable-table-row-" + i, () => {
          var cy = appUtilities.getActiveCy();
          var vu = cy.viewUtilities("get");
          var eles = cy.nodes().filter((x) => x.data("label") == nodeLabels[i]);
          vu.removeHighlights(eles);
        });
      }
    }

    function searchTable(table, filter, searchIdxes) {
      if (!searchIdxes) {
        searchIdxes = [0];
      }
      filter = filter.toUpperCase();
      var rows = table.getElementsByTagName("tr");

      // Loop through all table rows, and hide those who don't match the search query
      for (var i = 0; i < rows.length; i++) {
        for (var j = 0; j < searchIdxes.length; j++) {
          var col = rows[i].getElementsByTagName("td")[searchIdxes[0]];
          if (col) {
            var txt = col.textContent || col.innerText;
            if (txt.toUpperCase().indexOf(filter) > -1) {
              rows[i].style.display = "";
            } else {
              rows[i].style.display = "none";
            }
          }
        }
      }
    }

    // makes bubble sort based on column index in specified direction
    function sortTable(table, colIdx, dir) {
      var rows,
        switching,
        i,
        x,
        y,
        shouldSwitch,
        switchcount = 0;
      switching = true;
      // Set the sorting direction to ascending:
      if (!dir) {
        dir = "asc";
      }
      if (!colIdx) {
        colIdx = 0;
      }
      /* Make a loop that will continue until
      no switching has been done: */
      while (switching) {
        // Start by saying: no switching is done:
        switching = false;
        rows = table.rows;
        /* Loop through all table rows (except the
        first, which contains table headers): */
        for (i = 1; i < rows.length - 1; i++) {
          // Start by saying there should be no switching:
          shouldSwitch = false;
          /* Get the two elements you want to compare,
          one from current row and one from the next: */
          x = rows[i].getElementsByTagName("td")[colIdx];
          y = rows[i + 1].getElementsByTagName("td")[colIdx];
          if (!x || !y) {
            continue;
          }
          var v1 = x.innerHTML;
          var v2 = y.innerHTML;
          if (!isNaN(v1)) {
            v1 = +v1;
          }
          if (!isNaN(v2)) {
            v2 = +v2;
          }
          /* Check if the two rows should switch place,
          based on the direction, asc or desc: */
          if (dir == "asc") {
            // "-" is special character to show emmptiness
            if (v1 > v2 || (v1 != "-" && v2 == "-")) {
              // If so, mark as a switch and break the loop:
              shouldSwitch = true;
              break;
            }
          } else if (dir == "desc") {
            if (v1 < v2 || (v1 == "-" && v2 != "-")) {
              // If so, mark as a switch and break the loop:
              shouldSwitch = true;
              break;
            }
          }
        }
        if (shouldSwitch) {
          /* If a switch has been marked, make the switch
          and mark that a switch has been done: */
          rows[i].parentNode.insertBefore(rows[i + 1], rows[i]);
          switching = true;
          // Each time a switch is done, increase this count by 1:
          switchcount++;
        } else {
          /* If no switching has been done AND the direction is "asc",
          set the direction to "desc" and run the while loop again. */
          if (switchcount == 0 && dir == "asc") {
            dir = "desc";
            switching = true;
          }
        }
      }
    }

    $(document).on("click", '[id^="experiment-file-vis-"]', function (evt) {
      var chiseInstance = appUtilities.getActiveChiseInstance();
      var cy = appUtilities.getActiveCy();
      var fileName = this.id.substring(20);
      var subExperiments = $('[id^="experiment-vis-' + filename + '"]');
      var params = { fileName };
      params.self = self;

      if (this.value === "true") {
        cy.undoRedo().do("fileHide", params);
      } else {
        cy.undoRedo().do("fileUnhide", params);
      }
      self.render();
    });
    //file delete button
    $(document).on("click", '[id^="experiment-file-delete-"]', function (evt) {
      var cy = appUtilities.getActiveCy();
      var chiseInstance = appUtilities.getActiveChiseInstance();
      var fileName = evt.target.id.substring(23);
      var param = { fileName, self, document };
      cy.undoRedo().do("deleteFile", param);
    });
    //change experiment visibilty
    $(document).on("click", '[id^="experiment-vis-"]', function (evt) {
      var expRep = evt.target.id.substring(15);
      var index = expRep.indexOf("?");
      var fileName = expRep.substring(0, index);
      var expName = expRep.substring(index + 1);
      var params = { fileName, expName };
      params.evt = evt;
      params.self = self;
      var cy = appUtilities.getActiveCy();
      var chiseInstance = appUtilities.getActiveChiseInstance();
      if (evt.target.value === "true") {
        cy.undoRedo().do("hideExperimentPanel", params);
      } else {
        cy.undoRedo().do("unhideExperimentPanel", params);
      }
    });
    //remove experiment
    $(document).on("click", '[id^="experiment-delete-"]', function (evt) {
      var cy = appUtilities.getActiveCy();
      var chiseInstance = appUtilities.getActiveChiseInstance();
      var expRep = evt.target.id.substring(18);
      var cy = appUtilities.getActiveCy();
      var index = expRep.indexOf("?");
      var fileName = expRep.substring(0, index);
      var expName = expRep.substring(index + 1);
      var param = { self, fileName, expName, document };
      cy.undoRedo().do("updateExperimentPanel", param);
    });
  },

  recalculate: function () {
    var cy = appUtilities.getActiveCy();
    var chiseInstance = appUtilities.getActiveChiseInstance();
    var self = this;
    var fileNames = chiseInstance.getGroupedDataMap();
    param = self;
    self.params.experimentDescription.value = fileNames;
    cy.undoRedo().do("expOnLoad", param);
  },

  loadExperiment: function (params) {
    $(".validation-mode-tab").removeClass("active");
    $("#inspector-map-tab a").tab("show");

    var panels = $("#sbgn-inspector-map").find(".panel-heading");
    for (var i = 0; i < panels.length; i++) {
      if (
        !$(panels[i]).hasClass("collapsed") &&
        panels[i].id != "sbgn-inspector-map-properties-experiment-heading"
      ) {
        $(panels[i]).click();
      }
    }

    if (
      $("#sbgn-inspector-map-properties-experiment-heading").hasClass(
        "collapsed"
      )
    ) {
      $("#sbgn-inspector-map-properties-experiment-heading").click();
    }
    var cy = appUtilities.getActiveCy();
    var chiseInstance = appUtilities.getActiveChiseInstance();
    var generalProperties = appUtilities.getScratch(
      cy,
      "currentGeneralProperties"
    );
    var firstExperiment = generalProperties.experimentDescription;
    var self = this;
    var fileNames = chiseInstance.getGroupedDataMap();
    params.self = self;
    self.params.experimentDescription.value = fileNames;
    params.document = document;
    params.value = generalProperties.mapColorScheme;
    params.scheme_type = generalProperties.mapColorSchemeStyle;
    params.self2 = appUtilities.colorSchemeInspectorView;

    var ur = cy.undoRedo();
    var actions = [];
    //after the deleting the first experiemnt color schme should come back
    if (
      firstExperiment == undefined ||
      Object.keys(firstExperiment).length == 0 ||
      params.sampleExperiment
    ) {
      var defaultColorScheme =
        appUtilities.defaultGeneralProperties.mapColorScheme;
      var defaultColorSchemeStyle =
        appUtilities.defaultGeneralProperties.mapColorSchemeStyle;
      actions = appUtilities.getActionsToApplyMapColorScheme(
        defaultColorScheme,
        defaultColorSchemeStyle,
        appUtilities.colorSchemeInspectorView
      );
      actions.push({ name: "loadExperiment", param: params });
      ur.do("batch", actions);
    } else {
      cy.undoRedo().do("loadMore", params);
    }
  },

  render: function () {
    var cy = appUtilities.getActiveCy();
    var self = this;
    var chiseInstance = appUtilities.getActiveChiseInstance();
    var currentGeneralProperties = appUtilities.getScratch(
      cy,
      "currentGeneralProperties"
    );
    self.template = _.template($("#map-tab-experiment-template").html());
    currentGeneralProperties.experimentDescription =
      chiseInstance.getGroupedDataMap();
    this.$el.html(this.template(currentGeneralProperties));
    var refreshButtons = function (param) {
      var document = param.document;
      var visibleDataMapByExp = param.visibleDataMapByExp;
      var visibleFiles = param.visibleFiles;
      var fileDescription = param.fileDescription;
      var allVis = param.allVis;
      var fileTitle = param.fileTitle;
      for (let i in visibleDataMapByExp) {
        var index = i.indexOf("?");
        var fileName = i.substring(0, index);
        var expName = i.substring(index + 1);
        var buttonName = "experiment-vis-" + fileName + "?" + expName;
        var button = document.getElementById(buttonName);
        if (button != null) {
          if (
            visibleDataMapByExp[i] == true ||
            visibleDataMapByExp[i] === true
          ) {
            button.value = "true";
            button.style.backgroundColor = "";
          } else {
            button.value = "false";
            button.style.backgroundColor = "#EAEAEA";
            button.style.color = "#FFFFFF";
          }
        }
      }
      for (let i in visibleFiles) {
        var buttonName = "experiment-file-vis-" + i;
        var button = document.getElementById(buttonName);

        if (button != null) {
          if (fileTitle[i] != undefined && fileDescription[i] != undefined) {
            button.title =
              button.title +
              i +
              " \x0A(" +
              fileTitle[i].replace(/(\r\n|\n|\r)/gm, "") +
              ":\x0A" +
              fileDescription[i].replace(/(\r\n|\n|\r)/gm, "") +
              ")";
          } else if (fileDescription[i] != undefined) {
            button.title =
              button.title +
              i +
              " \x0A(" +
              fileDescription[i].replace(/(\r\n|\n|\r)/gm, "") +
              ")";
          } else if (fileTitle[i] != undefined) {
            button.title =
              button.title +
              i +
              " \x0A(" +
              fileTitle[i].replace(/(\r\n|\n|\r)/gm, "") +
              ")";
          } else {
            button.title = button.title + i;
          }

          if (visibleFiles[i] == true || visibleFiles[i] === true) {
            button.value = "true";
            button.style.backgroundColor = "";
          } else {
            button.value = "false";
            button.style.backgroundColor = "#EAEAEA";
            button.style.color = "#FFFFFF";
          }
        }
      }

      var buttonName = "experiment-hide-all";
      var button = document.getElementById(buttonName);

      if (button != null) {
        if (allVis) {
          button.value = "true";
          button.style.backgroundColor = "";
        } else {
          button.value = "false";
          button.style.backgroundColor = "#EAEAEA";
          button.style.color = "#FFFFFF";
        }
      }

      buttonName = "experiment-data-hide-all";
      button = document.getElementById(buttonName);
      if (button != null) {
        if (allVis) {
          button.value = "true";
        } else {
          button.value = "false";
        }
      }
    };
    var experimentalParams = chiseInstance.getExperimentalData();
    experimentalParams.document = document;
    refreshButtons(experimentalParams);
    //chiseInstance.buttonUpdate(document);
    if (
      currentGeneralProperties.experimentDescription.length > 0 ||
      Object.entries(currentGeneralProperties.experimentDescription).length != 0
    ) {
      //document.getElementById('sbgn-inspector-map-color-scheme').style.visibility = "hidden";
      document.getElementById("sbgn-inspector-map-color-scheme").style.display =
        "none";
    } else {
      document.getElementById("sbgn-inspector-map-color-scheme").style.display =
        "";
      // document.getElementById('sbgn-inspector-map-color-scheme').style.visibility = "initial";
    }
    return this;
  },
});

var SimulationPanelView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#simulation-view-template").html());
  },
  render: function (simulationData) {
    var self = this;
    self.template = _.template($("#simulation-view-template").html());
    $(self.el).html(self.template);
    $(self.el).modal("show");

    var plotElement = document.getElementById("simulation-plot");
    var layout = {
      margin: {
        pad: 15
      },
      showlegend: true,
      legend: {
        font: {
          size: 10
        },
        x: 1,
        xanchor: 'right',
        y: 1,
        bgcolor: 'rgba(255, 255, 255, 0.1)'
      },
      xaxis: {
        title: {
          text: "Time (s)",
        }
      },
      yaxis: {
        title: {
          text: "Quantity",
          standoff: 30
        }
      }
    }
    Plotly.newPlot(plotElement, simulationData, layout).then(() => {
      Plotly.relayout('simulation-plot', { 'showlegend': false });
    });
    const plotWrapper = document.getElementById('simulation-plot');
    plotWrapper.addEventListener('mouseenter', () => {
      Plotly.relayout('simulation-plot', { 'showlegend': true });
    });
    plotWrapper.addEventListener('mouseleave', () => {
      Plotly.relayout('simulation-plot', { 'showlegend': false });
    });
    return this;
  },
});

var simulationTabPanel = GeneralPropertiesParentView.extend({
  initialize: function() {
    $(document).on('click', "#map-simulation-properties-button", function (evt) {
      new SimulationPropertiesView({el: "#simulation_properties_table"}).render();
    });

    $(document).on("change", "#inspector-simulation-start, #inspector-simulation-end, #inspector-simulation-step", function (evt) {
      if (appUtilities.hasUserProfile()) {
        let inspectorId = this.id;
        const inspectorValue = this.value;
        
        inspectorId = inspectorId.replace(/^inspector-/, '').replace(/-([a-z])/, (_, c) => c.toUpperCase());
                
        appUtilities.setUserProfileProperty("simulationProperties", inspectorId, inspectorValue); 
      }
    })

    $(document).on("click", "#map-simulation-default-button", function (evt) {
      $("#inspector-simulation-start").val(appUtilities.defaultSimulationProperties.startTime);
      $("#inspector-simulation-end").val(appUtilities.defaultSimulationProperties.stopTime);
      $("#inspector-simulation-step").val(appUtilities.defaultSimulationProperties.stepCount);

      if (appUtilities.hasUserProfile()) {
        appUtilities.setUserProfileProperty("simulationProperties", "simulationStart", appUtilities.defaultSimulationProperties.startTime); 
        appUtilities.setUserProfileProperty("simulationProperties", "simulationEnd", appUtilities.defaultSimulationProperties.stopTime); 
        appUtilities.setUserProfileProperty("simulationProperties", "simulationStep", appUtilities.defaultSimulationProperties.stepCount); 
      }
    })

    $(document).on("click", "#map-simulate-button", function (evt) {
      if(appUtilities.getActiveChiseInstance().elementUtilities.mapType !== "SBML"){
        new ExportErrorView({el: "#exportError-table"}).render();
        document.getElementById("export-error-message").innerText = "Simulation is applicable to the SBML map type!";
        return;
      }
      var sbmlContent = appUtilities.getActiveChiseInstance().createSbml("");
      var startTime = $("#inspector-simulation-start").val();
      var endTime = $("#inspector-simulation-end").val();
      var stepCount = $("#inspector-simulation-step").val();

      var simulationDataParser = function(rawJsonData) {
        // Process Data
        var sim_data = []
        for (const [key, value] of Object.entries(rawJsonData)) {
            if(key === "time")
              continue;
            var trace = {
                x: rawJsonData.time,
                y: value,
                mode: "lines",
                name: key
            };
            sim_data.push(trace);
        }
        return sim_data;
      }
      var chiseInstance = appUtilities.getActiveChiseInstance();
      chiseInstance.startSpinner("simulation-spinner");
      $.ajax({
        url: "/simulate",
        type: "POST",
        data: {file: sbmlContent, start: startTime, stop: endTime, step: stepCount},
        success: function(data){
          chiseInstance.endSpinner("simulation-spinner");
          var parsedData = simulationDataParser(data) || "";
          new SimulationPanelView({el: '#simulation-view'}).render(parsedData);
        },
        error: function(err) {
          chiseInstance.endSpinner("simulation-spinner");
          new ExportErrorView({el: "#exportError-table"}).render();
          document.getElementById("export-error-message").innerText = "Simulation failed!";
          console.log(err);
        }
      });
    });
  },

  render: function() {
    // use the active cy instance
    var cy = appUtilities.getActiveCy();
    var chise = appUtilities.getActiveChiseInstance();

    this.template = _.template($("#map-tab-simulation-template").html());
    this.$el.empty();
    this.$el.html(this.template());
  }
});

var SimulationPropertiesView = GeneralPropertiesParentView.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#simulation-properties-view-template").html());
  },

  render: function () {
    var self = this;
    self.template = _.template($("#simulation-properties-view-template").html());
    $(self.el).html(self.template);

    var chise = appUtilities.getActiveChiseInstance();
    self.$("#add-parameter-btn").off("click").on("click", function () {
      chise.addParameter("", 0, "", true);
      self.renderParameters();
    });

    self.$("#delete-parameter-btn").off("click").on("click", function () {
      if (typeof self.selectedParamIndex === "number") {
        var paramIdx = self.params[self.selectedParamIndex].id
        chise.removeParameter(paramIdx);
        self.selectedParamIndex = null;
        self.renderParameters();
      }
    });

    self.$("#add-fd-btn").off("click").on("click", function () {
      chise.addFunctionDefinition("", [], "");
      self.renderFunctionDefinitions();
    });

    self.$("#delete-fd-btn").off("click").on("click", function () {
      if (typeof self.selectedFDIndex === "number") {
        var fdIdx = self.functionDefinitions[self.selectedFDIndex].id
        chise.removeFunctionDefinition(fdIdx);
        self.selectedFDIndex = null;
        self.renderFunctionDefinitions();
      }
    });

    $(document).off('fd-update').on('fd-update', function() {
      self.renderFunctionDefinitions();
    });

    $(document).off('ev-update').on('ev-update', function() {
      self.renderEvents();
    });

    $(document).off('ia-update').on('ia-update', function() {
      self.renderInitialAssignments();
    });

    $(document).off('rules-update').on('rules-update', function() {
      self.renderRules();
    });

    self.$("#add-ia-btn").off("click").on("click", function () {
      chise.addInitialAssignment("", "");
      self.renderInitialAssignments();
    });

    self.$("#delete-ia-btn").off("click").on("click", function () {
      if (typeof self.selectedIAIndex === "number") {
        var iaIdx = self.initialAssignments[self.selectedIAIndex].id
        chise.removeInitialAssignment(iaIdx);
        self.selectedIAIndex = null;
        self.renderInitialAssignments();
      }
    });

    self.$("#add-rule-btn").off("click").on("click", function () {
      chise.addRule("assignment", "", "");
      self.renderRules();
    });

    self.$("#delete-rule-btn").off("click").on("click", function () {
      if (typeof self.selectedRuleIndex === "number") {
        var ruleIdx = self.rules[self.selectedRuleIndex].id;
        chise.removeRule(ruleIdx);
        self.selectedRuleIndex = null;
        self.renderRules();
      }
    });

    self.$("#add-event-btn").off("click").on("click", function () {
      chise.addEvent(false, false, false, "", "", "", []);
      self.renderEvents();
    });

    self.$("#delete-event-btn").off("click").on("click", function () {
      if (typeof self.selectedEventIndex === "number") {
        var eventId = self.events[self.selectedEventIndex].id;
        chise.removeEvent(eventId);
        self.selectedEventIndex = null;
        self.renderEvents();
      }
    });

    self.$('#add-custom-unit-btn').off("click").on('click', function(){
      chise.addUnitDefinition("", []);
      self.renderCustomUnits();
    });

    self.$('#delete-custom-unit-btn').off("click").on('click', function(){
      if (typeof self.selectedCustomUnitIndex === 'number') {
        var id = self.customUnits[self.selectedCustomUnitIndex].id;
        chise.removeUnitDefinition(id);
        self.selectedCustomUnitIndex = null;
        self.renderCustomUnits();
      }
    });

    self.renderParameters();
    self.renderFunctionDefinitions();
    self.renderInitialAssignments();
    self.renderRules();
    self.renderEvents();
    self.renderCustomUnits();

    $(self.el).modal("show");
  },

  renderParameters: function () {
    var self = this;
    var $tbody = self.$("#parameters-table-body");
    $tbody.empty();

    var chise = appUtilities.getActiveChiseInstance();
    self.params = chise.getParameters();
    self.params.forEach(function (param, index) {
      var $row = $(`
        <tr>
          <td>${index + 1}</td>
          <td><input type="text" class="form-control param-name" value="${param.name != null ? param.name : ''}"></td>
          <td><input type="number" class="form-control param-value" value="${param.value != null ? param.value : ''}"></td>
          <td>
            <select class="layout-text form-control param-units">
              <option value="">Select unit</option>
              <option value="second">second</option>
              <option value="mole">mole</option>
              <option value="liter">liter</option>
              <option value="mole_per_liter">mole/liter</option>
              <option value="1_per_second">1/second</option>
            </select>
          </td>
          <td class="text-center">
            <input type="checkbox" class="param-constant" ${param.constant ? "checked" : ""}>
          </td>
        </tr>
      `);

      // populate parameter units with base kinds + custom unit definitions (value=id, text=name)
      (function populateParamUnits(){
        var $sel = $row.find('.param-units');
        $sel.empty();
        $sel.append($('<option value=""></option>').text('Select unit'));
        try {
          var baseKinds = (chise.getBaseUnitKinds && chise.getBaseUnitKinds()) || [];
          var customDefs = (chise.getUnitDefinitions && chise.getUnitDefinitions()) || [];
          baseKinds.forEach(function(k){ $sel.append($('<option></option>').attr('value', k).text(k)); });
          customDefs.forEach(function(def){
            var text = (def.name && def.name.length) ? def.name : def.id;
            $sel.append($('<option></option>').attr('value', def.id).text(text));
          });
        } catch(e) {}
        var current = param.units || "";
        if (current && $sel.find('option[value="'+current.replace(/"/g,'\\"')+'"]').length === 0){
          $sel.append($('<option></option>').attr('value', current).text(current));
        }
        $sel.val(current);
      })();

      $row.find(".param-name").off("input").on("input", function () {
        chise.setParameter(param.id, "name", $(this).val());
        param.name = $(this).val();
      });
      $row.find(".param-value").off("input").on("input", function () {
        chise.setParameter(param.id, "value", $(this).val());
        param.value = parseFloat($(this).val());
      });
      $row.find(".param-units").off("change").on("change", function () {
        chise.setParameter(param.id, "units", $(this).val());
        param.units = $(this).val();
      });
      $row.find(".param-constant").off("change").on("change", function () {
        chise.setParameter(param.id, "constant", $(this).is(":checked"));
        param.constant = $(this).is(":checked");
      });

      $row.on("click", function () {
        $tbody.find("tr").removeClass("selected");  // single-select mode
        $row.addClass("selected");
        self.selectedParamIndex = index;
      });

      $tbody.append($row);
    });
  },

  renderFunctionDefinitions: function () {
    var self = this;
    var $tbody = self.$("#function-definitions-table-body");
    $tbody.empty();

    var chise = appUtilities.getActiveChiseInstance();
    self.functionDefinitions = chise.getFunctionDefinitions();
    self.functionDefinitions.forEach(function (fd, index) {
      var $row = $(`
      <tr>
        <td>${index + 1}</td>
        <td>
          <input type="text"
                class="form-control fd-name"
                value="${fd.name != null ? fd.name : ''}">
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 5px;">
            <input type="text"
                  class="form-control fd-function-preview"
                  value="${fd.body != null ? fd.body : ''}"
                  readonly
                  style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <img src="app/img/toolbar/edit.svg"
                alt="Edit Function"
                class="fd-math"
                style="width: 16px; height: 16px; flex: 0 0 auto;">
          </div>
        </td>
      </tr>
      `);

      $row.find(".fd-name").off("input").on("input", function () {
        chise.setFunctionDefinition(fd.id, "name", $(this).val());
        fd.name = $(this).val();
      });

      $row.find(".fd-math").off("input").on("click", function () {
        new FunctionDefinitionMathModalView({ el: "#function-definition-math-div"}).render(fd);
      });

      $row.off("click").on("click", function () {
        $tbody.find("tr").removeClass("selected");  // single-select mode
        $row.addClass("selected");
        self.selectedFDIndex = index;
      });

      $tbody.append($row);
    });
  },

  renderCustomUnits: function(){
    var self = this;
    var $tbody = self.$('#custom-units-table-body');
    $tbody.empty();

    var chise = appUtilities.getActiveChiseInstance();
    self.customUnits = chise.getUnitDefinitions ? chise.getUnitDefinitions() : [];

    self.customUnits.forEach(function(ud, index){
      var $row = $(`
        <tr>
          <td>${index + 1}</td>
          <td><input type=\"text\" class=\"form-control unit-name\" value=\"${ud.name != null ? ud.name : ''}\"></td>
          <td><button class="btn btn-default unit-set">Set Unit</button></td>
        </tr>
      `);

      $row.find('.unit-name').off("input").on('input', function(){
        var newName = $(this).val();
        chise.setUnitDefinition(ud.id, 'name', newName);
        ud.name = newName;
      });

      $row.find('.unit-set').off("click").on('click', function(){
        new UnitDefinitionModalView({ el: '#unit-definition-div' }).render(ud);
      });

      $row.off("click").on('click', function(){
        $tbody.find('tr').removeClass('selected');
        $row.addClass('selected');
        self.selectedCustomUnitIndex = index;
      });

      $tbody.append($row);
    });
  },

  renderInitialAssignments: function () {
    var self = this;
    var $tbody = self.$("#initial-assignments-table-body");
    $tbody.empty();

    var chise = appUtilities.getActiveChiseInstance();
    self.initialAssignments = chise.getInitialAssignments();
    self.initialAssignments.forEach(function (ia, index) {
      var $row = $(`
      <tr>
        <td>${index + 1}</td>
        <td>
          <input type="text"
                class="form-control ia-symbol"
                value="${ia.symbol != null ? chise.convertIdsToNamesInFormula(ia.symbol) : ''}">
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 5px;">
            <input type="text"
                  class="form-control fd-function-preview"
                  value="${ia.math != null ? chise.convertIdsToNamesInFormula(ia.math) : ''}"
                  readonly
                  style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <img src="app/img/toolbar/edit.svg"
                alt="Edit Assignment"
                class="ia-math"
                style="width: 16px; height: 16px; flex: 0 0 auto;">
          </div>
        </td>
      </tr>
      `);

      $row.find(".ia-symbol").off("input").on("input", function () {
        ia.symbol = $(this).val();
        chise.setInitialAssignment(ia.id, "symbol", chise.convertNamesToIdsInFormula($(this).val()));
      });

      $row.find(".ia-math").off("click").on("click", function () {
        new InitialAssignmentMathModalView({ el: "#initial-assignment-math-div"}).render(ia);
      });

      $row.off("click").on("click", function () {
        $tbody.find("tr").removeClass("selected");  // single-select mode
        $row.addClass("selected");
        self.selectedIAIndex = index;
      });

      $tbody.append($row);
    });
  },

  renderRules: function () {
    var self = this;
    var $tbody = self.$("#rules-table-body");
    $tbody.empty();

    var chise = appUtilities.getActiveChiseInstance();
    self.rules = chise.getRules ? chise.getRules() : [];
    self.rules.forEach(function (rule, index) {
      var $row = $(`
      <tr>
        <td>${index + 1}</td>
        <td>
          <select class="layout-text form-control rule-type">
            <option value="assignment">Assignment</option>
            <option value="rate">Rate</option>
          </select>
        </td>
        <td>
          <input type="text"
                class="form-control rule-target"
                value="${rule.target != null ? chise.convertIdsToNamesInFormula(rule.target) : ''}"
                style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 5px;">
            <input type="text"
                  class="form-control rule-math-preview"
                  value="${rule.math != null ? chise.convertIdsToNamesInFormula(rule.math) : ''}"
                  readonly
                  style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <img src="app/img/toolbar/edit.svg"
                alt="Edit Rule"
                class="rule-math"
                style="width: 16px; height: 16px; flex: 0 0 auto;">
          </div>
        </td>
      </tr>
      `);

      $row.find(".rule-type").val(rule.type || "assignment");

      $row.find(".rule-type").off("change").on("change", function () {
        var newType = $(this).val();
        chise.setRule(rule.id, "type", newType);
        rule.type = newType;
      });

      $row.find(".rule-target").off("input").on("input", function () {
        var newTarget = $(this).val();
        rule.target = newTarget;
        chise.setRule(rule.id, "target", chise.convertNamesToIdsInFormula(newTarget));
      });

      $row.find(".rule-math").off("click").on("click", function () {
        new RuleMathModalView({ el: "#rule-math-div" }).render(rule);
      });

      $row.off("click").on("click", function () {
        $tbody.find("tr").removeClass("selected");
        $row.addClass("selected");
        self.selectedRuleIndex = index;
      });

      $tbody.append($row);
    });
  },

  renderEvents: function () {
    var self = this;
    var $tbody = self.$("#events-table-body");
    $tbody.empty();

    var chise = appUtilities.getActiveChiseInstance();
    self.events = chise.getEvents ? chise.getEvents() : [];
    self.events.forEach(function (ev, index) {
      var $row = $(`
      <tr>
        <td>${index + 1}</td>
        <td class="text-center">
          <input type="checkbox" class="event-use-trigger-values" ${ev.useValuesFromTriggerTime ? "checked" : ""}>
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 5px;">
            <input type="text"
                  class="form-control event-trigger-preview"
                  value="${ev.trigger.math != null ? chise.convertIdsToNamesInFormula(ev.trigger.math) : ''}"
                  readonly
                  style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <img src="app/img/toolbar/edit.svg"
                alt="Edit Trigger"
                class="event-trigger"
                style="width: 16px; height: 16px; flex: 0 0 auto;">
          </div>
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 5px;">
            <input type="text"
                  class="form-control event-priority-preview"
                  value="${ev.priority != null ? chise.convertIdsToNamesInFormula(ev.priority) : ''}"
                  readonly
                  style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <img src="app/img/toolbar/edit.svg"
                alt="Edit Priority"
                class="event-priority"
                style="width: 16px; height: 16px; flex: 0 0 auto;">
          </div>
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 5px;">
            <input type="text"
                  class="form-control event-delay-preview"
                  value="${ev.delay != null ? chise.convertIdsToNamesInFormula(ev.delay) : ''}"
                  readonly
                  style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <img src="app/img/toolbar/edit.svg"
                alt="Edit Delay"
                class="event-delay"
                style="width: 16px; height: 16px; flex: 0 0 auto;">
          </div>
        </td>
        <td>
          <button class="btn btn-default event-assignments">Edit Actions</button>
        </td>
      </tr>
      `);

      $row.find('.event-use-trigger-values').off("change").on('change', function(){
        var val = $(this).is(':checked');
        chise.setEvent(ev.id, 'useValuesFromTriggerTime', val);
        ev.useValuesFromTriggerTime = val;
      });

      $row.find('.event-trigger').off("click").on('click', function(){
        new EventTriggerModalView({ el: '#event-trigger-div' }).render(ev);
      });

      $row.find('.event-priority').off("click").on('click', function(){
        new EventPriorityModalView({ el: '#event-priority-div' }).render(ev);
      });

      $row.find('.event-delay').off("click").on('click', function(){
        new EventDelayModalView({ el: '#event-delay-div' }).render(ev);
      });

      $row.find('.event-assignments').off("click").on('click', function(){
        new EventActionsModalView({ el: '#event-assignments-div' }).render(ev);
      });

      $row.off("click").on('click', function(){
        $tbody.find('tr').removeClass('selected');
        $row.addClass('selected');
        self.selectedEventIndex = index;
      });

      $tbody.append($row);
    });
  },
});

var FunctionDefinitionMathModalView = Backbone.View.extend({
  initialize: function () {
    this.template = _.template($("#function-definition-modal-template").html());
  },

  render: function (fd) {
    var self = this;
    this.fd = fd;
    self.template = _.template($("#function-definition-modal-template").html());
    $(self.el).html(self.template);
    var $modal = $(self.template);

    var chise = appUtilities.getActiveChiseInstance();

    $modal.find("#function-args-field").val(self.fd.args ? self.fd.args.join(", ") : "");
    $modal.find("#function-body-field").val(chise.convertIdsToNamesInFormula(self.fd.body) || "");

    $modal.find("#save-function-definition").off('click').on("click", function () {
      var newArgs = $modal.find("#function-args-field").val().split(",").map(s => s.trim()).filter(Boolean);
      var newBody = $modal.find("#function-body-field").val();
      self.fd.args = newArgs;
      self.fd.body = newBody;
      newBody = chise.convertNamesToIdsInFormula(newBody);
      chise.setFunctionDefinition(self.fd.id, "args", newArgs);
      chise.setFunctionDefinition(self.fd.id, "body", newBody);

      $(document).trigger("fd-update");
      $(self.el).modal("hide");
    });

    $modal.find("#cancel-function-definition").off('click').on("click", function () {
      $(self.el).modal("hide");
    });

    $(self.el).modal("show");
  }
});

var InitialAssignmentMathModalView = Backbone.View.extend({
  initialize: function () {
    this.template = _.template($("#initial-assignment-modal-template").html());
  },

  render: function (ia) {
    var self = this;
    this.ia = ia;
    self.template = _.template($("#initial-assignment-modal-template").html());
    $(self.el).html(self.template);
    var $modal = $(self.template);

    var chise = appUtilities.getActiveChiseInstance();
    self.ia.math = chise.convertIdsToNamesInFormula(self.ia.math);
    $modal.find("#initial-assignment-math-field").val(self.ia.math);

    $modal.find("#save-initial-assignment").off('click').on("click", function () {
      var newMath = $modal.find("#initial-assignment-math-field").val();
      self.ia.math = newMath;
      newMath = chise.convertNamesToIdsInFormula(newMath);
      chise.setInitialAssignment(self.ia.id, "math", newMath);
      $(document).trigger("ia-update");
      $(self.el).modal("hide");
    });

    $modal.find("#cancel-initial-assignment").off('click').on("click", function () {
      $(self.el).modal("hide");
    });

    $(self.el).modal("show");
  }
});

var RuleMathModalView = Backbone.View.extend({
  initialize: function () {
    this.template = _.template($("#rule-modal-template").html());
  },

  render: function (rule) {
    var self = this;
    this.rule = rule;
    self.template = _.template($("#rule-modal-template").html());
    $(self.el).html(self.template);
    var $modal = $(self.template);

    var chise = appUtilities.getActiveChiseInstance();
    self.rule.math = chise.convertIdsToNamesInFormula(self.rule.math);
    $modal.find("#rule-math-field").val(self.rule.math);

    $modal.find("#save-rule").off('click').on("click", function () {
      var newMath = $modal.find("#rule-math-field").val();
      self.rule.math = newMath;
      newMath = chise.convertNamesToIdsInFormula(newMath);
      chise.setRule(self.rule.id, "math", newMath);
      $(document).trigger("rules-update");
      $(self.el).modal("hide");
    });

    $modal.find("#cancel-rule").off('click').on("click", function () {
      $(self.el).modal("hide");
    });

    $(self.el).modal("show");
  }
});

var EventTriggerModalView = Backbone.View.extend({
  initialize: function () {
    this.template = _.template($("#event-trigger-modal-template").html());
  },
  render: function (ev) {
    var self = this;
    this.ev = ev;
    self.template = _.template($("#event-trigger-modal-template").html());
    $(self.el).html(self.template);
    var $modal = $(self.template);

    var chise = appUtilities.getActiveChiseInstance();
    self.ev.trigger.math = chise.convertIdsToNamesInFormula(self.ev.trigger.math);

    $modal.find('#event-trigger-initial-value').prop('checked', !!(self.ev.trigger && self.ev.trigger.initialValue));
    $modal.find('#event-trigger-persistent').prop('checked', !!(self.ev.trigger && self.ev.trigger.persistent));
    $modal.find('#event-trigger-math').val(self.ev.trigger && self.ev.trigger.math ? self.ev.trigger.math : '');

    $modal.find('#save-event-trigger').off('click').on('click', function(){
      var initial = $modal.find('#event-trigger-initial-value').is(':checked');
      var persistent = $modal.find('#event-trigger-persistent').is(':checked');
      var math = $modal.find('#event-trigger-math').val();
      self.ev.trigger.initialValue = initial;
      self.ev.trigger.persistent = persistent;
      self.ev.trigger.math = math;

      math = chise.convertNamesToIdsInFormula(math);
      chise.setEventTrigger(self.ev.id, 'initialValue', initial);
      chise.setEventTrigger(self.ev.id, 'persistent', persistent);
      chise.setEventTrigger(self.ev.id, 'math', math);

      $(document).trigger("ev-update");
      $(self.el).modal('hide');
    });

    $modal.find('#cancel-event-trigger').on('click', function(){
      $(self.el).modal('hide');
    });

    $(self.el).modal('show');
  }
});

var EventPriorityModalView = Backbone.View.extend({
  initialize: function () {
    this.template = _.template($("#event-priority-modal-template").html());
  },
  render: function (ev) {
    var self = this;
    this.ev = ev;
    self.template = _.template($("#event-priority-modal-template").html());
    $(self.el).html(self.template);
    var $modal = $(self.template);

    var chise = appUtilities.getActiveChiseInstance();
    self.ev.priority = chise.convertIdsToNamesInFormula(self.ev.priority);

    $modal.find('#event-priority-math').val(self.ev.priority);

    $modal.find('#save-event-priority').off('click').on('click', function(){
      var math = $modal.find('#event-priority-math').val();
      self.ev.priority = math;
      math = chise.convertNamesToIdsInFormula(math);
      chise.setEvent(self.ev.id, 'priority', math);
      $(document).trigger("ev-update");
      $(self.el).modal('hide');
    });

    $modal.find('#cancel-event-priority').off('click').on('click', function(){
      $(self.el).modal('hide');
    });

    $(self.el).modal('show');
  }
});

var EventDelayModalView = Backbone.View.extend({
  initialize: function () {
    this.template = _.template($("#event-delay-modal-template").html());
  },
  render: function (ev) {
    var self = this;
    this.ev = ev;
    self.template = _.template($("#event-delay-modal-template").html());
    $(self.el).html(self.template);
    var $modal = $(self.template);

    var chise = appUtilities.getActiveChiseInstance();
    self.ev.delay = chise.convertIdsToNamesInFormula(self.ev.delay);

    $modal.find('#event-delay-math').val(self.ev.delay);

    $modal.find('#save-event-delay').off('click').on('click', function(){
      var math = $modal.find('#event-delay-math').val();
      self.ev.delay = math;
      math = chise.convertNamesToIdsInFormula(math);
      chise.setEvent(self.ev.id, 'delay', math);
      $(document).trigger("ev-update");
      $(self.el).modal('hide');
    });

    $modal.find('#cancel-event-delay').off('click').on('click', function(){
      $(self.el).modal('hide');
    });

    $(self.el).modal('show');
  }
});

var EventActionsModalView = Backbone.View.extend({
  initialize: function () {
    this.template = _.template($("#event-assignments-modal-template").html());
  },
  render: function (ev) {
    var self = this;
    this.ev = ev;
    self.template = _.template($("#event-assignments-modal-template").html());
    $(self.el).html(self.template);
    var $modal = $(self.template);

    var chise = appUtilities.getActiveChiseInstance();
    self.ev.assignments = self.ev.assignments.map(a => ({
      target: chise.convertIdsToNamesInFormula(a.target),
      math: chise.convertIdsToNamesInFormula(a.math)
    }));

    // simple in-memory selection index
    var assignments = Array.isArray(self.ev.assignments) ? self.ev.assignments : [];
    var selectedIdx = 0;

    function renderTargets() {
      var $tbody = $modal.find('#event-assignment-targets-body');
      $tbody.empty();
      assignments.forEach(function(a, i){
        var $tr = $('<tr></tr>');
        var $td = $('<td style="padding: 6px 8px; border-bottom: 1px solid #e5e5e5;"></td>');
        var $input = $('<input type="text" class="form-control layout-text" />').val(a.target || '');
        $input.off('input').on('input', function(){
          assignments[i].target = $(this).val();
        });
        $tr.off('click').on('click', function(){
          $tbody.find('tr').removeClass('selected');
          $tr.addClass('selected');
          selectedIdx = i;
          $modal.find('#event-assignment-math').val(assignments[selectedIdx].math || '');
        });
        if(i === selectedIdx){
          $tr.addClass('selected');
          $modal.find('#event-assignment-math').val(assignments[selectedIdx].math || '');
        }
        $td.append($input);
        $tr.append($td);
        $tbody.append($tr);
      });

      if(assignments.length === 0){
        selectedIdx = -1;
        $modal.find('#event-assignment-math').val('');
      } else if(selectedIdx < 0){
        selectedIdx = 0;
        $modal.find('#event-assignment-math').val(assignments[selectedIdx].math || '');
        $tbody.find('tr').eq(selectedIdx).addClass('selected');
      }
    }

    $modal.off('click', '#add-event-assignment').on('click', '#add-event-assignment', function(){
      chise.addEventAssignment(self.ev.id, '', '');
      assignments.push({ target: '', math: '' });
      selectedIdx = assignments.length - 1;
      renderTargets();
    });

    $modal.off('click', '#remove-event-assignment').on('click', '#remove-event-assignment', function(){
      if(selectedIdx >= 0){
        chise.removeEventAssignment(self.ev.id, selectedIdx);
        assignments.splice(selectedIdx, 1);
        selectedIdx = Math.min(selectedIdx, assignments.length - 1);
        renderTargets();
      }
    });

    $modal.off('input', '#event-assignment-math').on('input', '#event-assignment-math', function(){
      if(selectedIdx >= 0 && assignments[selectedIdx]){
        var newMath = $(this).val();
        assignments[selectedIdx].math = newMath;
      }
    });

    $modal.find('#save-event-assignments').off('click').on('click', function(){
      assignments = assignments.map(a => ({
        target: chise.convertNamesToIdsInFormula(a.target),
        math: chise.convertNamesToIdsInFormula(a.math)
      }));
      chise.setEvent(self.ev.id, 'assignments', assignments);
      $(self.el).modal('hide');
    });

    $modal.find('#cancel-event-assignments').off('click').on('click', function(){
      $(self.el).modal('hide');
    });

    renderTargets();
    $(self.el).modal('show');
  }
});

var UnitDefinitionModalView = Backbone.View.extend({
  initialize: function(){
    this.template = _.template($('#unit-definition-modal-template').html());
  },
  render: function(ud){
    var self = this;
    this.ud = ud;
    self.template = _.template($('#unit-definition-modal-template').html());
    $(self.el).html(self.template);
    var $modal = $(self.template);

    var chise = appUtilities.getActiveChiseInstance();
    var components = Array.isArray(self.ud.units) ? self.ud.units : [];

    var selectedIdx = -1;

    function renderComponents(){
      var $tbody = $modal.find('#unit-components-body');
      $tbody.empty();
      var kinds = (chise.getBaseUnitKinds && chise.getBaseUnitKinds()) || [];
      components.forEach(function(c, i){
        var $tr = $('<tr></tr>');
        var $tdMult = $('<td></td>');
        var $tdScale = $('<td></td>');
        var $tdKind = $('<td></td>');
        var $tdExp = $('<td></td>');

        var $mult = $('<input type="number" step="any" class="form-control layout-text" />').val(typeof c.multiplier === 'number' ? c.multiplier : 1);
        var $scale = $('<input type="number" step="1" class="form-control layout-text" />').val(typeof c.scale === 'number' ? c.scale : 0);
        var $kind;
        if (Array.isArray(kinds) && kinds.length > 0){
          $kind = $('<select class="form-control layout-text"></select>');
          $kind.append($('<option value=""></option>').text(''));
          kinds.forEach(function(k){
            var $opt = $('<option></option>').attr('value', k).text(k);
            $kind.append($opt);
          });
          $kind.val(c.kind || '');
        } else {
          $kind = $('<input type="text" class="form-control layout-text" />').val(c.kind || '');
        }
        var $exp = $('<input type="number" step="1" class="form-control layout-text" />').val(typeof c.exponent === 'number' ? c.exponent : 1);

        $mult.off("input").on('input', function(){ components[i].multiplier = parseFloat($(this).val()); });
        $scale.off("input").on('input', function(){ components[i].scale = parseInt($(this).val(), 10); });
        $kind.off("input change").on('input change', function(){ components[i].kind = $(this).val(); });
        $exp.off("input").on('input', function(){ components[i].exponent = parseInt($(this).val(), 10); });

        $tr.off("click").on('click', function(){
          $tbody.find('tr').removeClass('selected');
          $tr.addClass('selected');
          selectedIdx = i;
        });

        $tdMult.append($mult); $tdScale.append($scale); $tdKind.append($kind); $tdExp.append($exp);
        $tr.append($tdMult, $tdScale, $tdKind, $tdExp);
        $tbody.append($tr);
      });
    }

    $modal.off('click', '#add-unit-component').on('click', '#add-unit-component', function(){
      components.push({ kind: '', exponent: 1, scale: 0, multiplier: 1 });
      renderComponents();
    });

    $modal.off('click', '#remove-unit-component').on('click', '#remove-unit-component', function(){
      if(selectedIdx >= 0){
        components.splice(selectedIdx, 1);
        selectedIdx = -1;
        renderComponents();
      }
    });

    $modal.off('click', '#save-unit-definition').on('click', '#save-unit-definition', function(){
      chise.setUnitDefinition(self.ud.id, 'units', components);
      $(self.el).modal('hide');
    });

    $modal.off('click', '#cancel-unit-definition').on('click', '#cancel-unit-definition', function(){
      $(self.el).modal('hide');
    });

    renderComponents();
    $(self.el).modal('show');
  }
});


String.prototype.replaceAll = function (search, replace) {
  //if replace is not sent, return original string otherwise it will
  //replace search string with 'undefined'.
  if (replace === undefined) {
    return this.toString();
  }

  return this.replace(new RegExp("[" + search + "]", "g"), replace);
};

//Global variable used to check which PathwayCommon dialog was open recently
//Clicking Ok in Error dialog will redirect to opening of that certain dialog again
var PCdialog = "";

/**
 * Neighborhood Query view for the Sample Application.
 */
var NeighborhoodQueryView = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template($("#query-neighborhood-template").html());
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template($("#query-neighborhood-template").html());
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "Neighborhood";

    $(document)
      .off("click", "#save-query-neighborhood")
      .on("click", "#save-query-neighborhood", async function (evt) {
        // use active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the associated cy instance
        var cy = chiseInstance.getCy();

        self.currentQueryParameters.geneSymbols = document.getElementById(
          "query-neighborhood-gene-symbols"
        ).value;
        self.currentQueryParameters.lengthLimit = Number(
          document.getElementById("query-neighborhood-length-limit").value
        );
        var removeDisconnected = document.getElementById(
          "query-neighborhood-checkbox"
        ).checked;
        var removeRedundant = document.getElementById(
          "query-neighborhood-redundant-checkbox"
        ).checked;

        var geneSymbols = self.currentQueryParameters.geneSymbols.trim();
        if (geneSymbols.length === 0) {
          document.getElementById("query-neighborhood-gene-symbols").focus();
          return;
        }
        // geneSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
        geneSymbols = geneSymbols.replace(/[^a-zA-Z0-9\-\n\t ]/g, "").trim();
        if (geneSymbols.length === 0) {
          $(self.el).modal("toggle");
          new PromptInvalidQueryView({
            el: "#prompt-invalidQuery-table",
          }).render();
          return;
        }
        if (self.currentQueryParameters.lengthLimit > 2) {
          $(self.el).modal("toggle");
          new PromptInvalidLengthLimitView({
            el: "#prompt-invalidLengthLimit-table",
          }).render();
          document.getElementById("query-neighborhood-length-limit").focus();
          return;
        }

        var geneSymbolsArray = geneSymbols
          .replaceAll("\n", " ")
          .replaceAll("\t", " ")
          .split(" ");
        // Check if duplicate symbols are given or not
        if (handleDuplicateGenes(geneSymbolsArray)) {
          return;
        }

        var queryURL =
          "http://www.pathwaycommons.org/pc2/graph?format=SBGN&kind=NEIGHBORHOOD&limit=" +
          self.currentQueryParameters.lengthLimit;

        var filename = "";
        var sources = "";
        for (var i = 0; i < geneSymbolsArray.length; i++) {
          var currentGeneSymbol = geneSymbolsArray[i];
          if (
            currentGeneSymbol.length == 0 ||
            currentGeneSymbol == " " ||
            currentGeneSymbol == "\n" ||
            currentGeneSymbol == "\t"
          ) {
            continue;
          }
          sources = sources + "&source=" + currentGeneSymbol;

          if (filename == "") {
            filename = currentGeneSymbol;
          } else {
            filename = filename + "_" + currentGeneSymbol;
          }
        }
        filename = filename + "_NEIGHBORHOOD.nwt";
        queryURL = queryURL + sources;

        var neighborhoodQueryHighlighting = function () {
          eles = cy.collection();
          geneSymbolsArray.forEach(function (gene) {
            eles.merge(
              cy.nodes().filter(function (ele) {
                if (
                  ele.data("label") &&
                  ele.data("label").toLowerCase().indexOf(gene.toLowerCase()) >=
                    0
                ) {
                  return true;
                }
                return false;
              })
            );
          });
          var x = cy
            .elements()
            .kNeighborhood(
              eles,
              self.currentQueryParameters.lengthLimit,
              "BOTHSTREAM"
            );
          cy.viewUtilities("get").highlight(x.neighborNodes, 2);
          cy.viewUtilities("get").highlight(x.neighborEdges, 2);
          cy.viewUtilities("get").highlight(eles, 3);
        };

        // Define this after the queryURL to make sure.
        var sendNeighborhoodQuery = function () {
          var currentGeneralProperties = appUtilities.getScratch(
            cy,
            "currentGeneralProperties"
          );
          var currentInferNestingOnLoad =
            currentGeneralProperties.inferNestingOnLoad;
          var currentLayoutProperties = appUtilities.getScratch(
            cy,
            "currentLayoutProperties"
          );

          $.ajax({
            type: "get",
            url: "/utilities/testURL",
            data: { url: queryURL },
            success: function (data) {
              if (
                !data.error &&
                data.response.statusCode == 200 &&
                data.response.body
              ) {
                var xml = $.parseXML(data.response.body);
                $(document).trigger("sbgnvizLoadFile", [filename, cy]);
                currentGeneralProperties.inferNestingOnLoad = false;
                chiseInstance.updateGraph(
                  chiseInstance.convertSbgnmlToJson(xml),
                  undefined,
                  currentLayoutProperties
                );
                currentGeneralProperties.inferNestingOnLoad =
                  currentInferNestingOnLoad;

                if (removeRedundant)
                  appUtilities.removeDuplicateProcessesAfterQuery();
                if (removeDisconnected)
                  appUtilities.removeDisconnectedNodesAfterQuery(
                    geneSymbolsArray
                  );
                neighborhoodQueryHighlighting();

                $(document).trigger("sbgnvizLoadFileEnd", [filename, cy]);
              } else if (data.error) {
                let { code } = data.error;
                if (code === "ESOCKETTIMEDOUT") {
                  new PromptRequestTimedOutView({
                    el: "#prompt-requestTimedOut-table",
                  }).render();
                }
              } else if (data.response.body === "") {
                new PromptEmptyQueryResultView({
                  el: "#prompt-emptyQueryResult-table",
                }).render();
              } else if (!data.error && data.response.statusCode == 500) {
                new InternalServerError({
                  el: "#prompt-internal-server-table",
                }).render();
              } else {
                new PromptInvalidQueryView({
                  el: "#prompt-invalidQuery-table",
                }).render();
              }
              chiseInstance.endSpinner("neighborhood-spinner");
            },
            error: function (xhr, options, err) {
              new PromptInvalidQueryView({
                el: "#prompt-invalidQuery-table",
              }).render();
              chiseInstance.endSpinner("neighborhood-spinner");
            },
          });
        };

        var sendQueries = async function () {
          $(self.el).modal("toggle");
          chiseInstance.startSpinner("neighborhood-spinner");
          // Check if the gene symbols that are added even exist in the database or not
          if (await handleGeneDoesNotExist(geneSymbolsArray)) {
            chiseInstance.endSpinner("neighborhood-spinner");
            return;
          }
          sendNeighborhoodQuery();
        };

        // Ask for permission
        if (cy.nodes().length != 0) {
          new PromptConfirmationView({
            el: "#prompt-confirmation-table",
          }).render(sendQueries);
        } else {
          sendQueries();
        }
      });

    $(document)
      .off("click", "#cancel-query-neighborhood")
      .on("click", "#cancel-query-neighborhood", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Neighborhood Query view for querying local database.
 */
var NeighborhoodQueryViewLocalDB = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template(
      $("#query-neighborhood-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template(
      $("#query-neighborhood-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "Neighborhood in localDB";

    $(document)
      .off("click", "#save-query-neighborhood-localdatabase")
      .on(
        "click",
        "#save-query-neighborhood-localdatabase",
        async function (evt) {
          // use active chise instance
          var chiseInstance = appUtilities.getActiveChiseInstance();
          const sendNeighborhoodQuery = async function () {

            self.currentQueryParameters.geneSymbols = document.getElementById(
              "query-neighborhood-localdatabase-gene-symbols"
            ).value;
            self.currentQueryParameters.lengthLimit = Number(
              document.getElementById(
                "query-neighborhood-localdatabase-length-limit"
              ).value
            );

            var removeDisconnected = document.getElementById(
              "query-neighborhood-localdatabase-checkbox"
            ).checked;
            var removeRedundant = document.getElementById(
              "query-neighborhood-localdatabase-redundant-checkbox"
            ).checked;
            var geneSymbols = self.currentQueryParameters.geneSymbols.trim();
            if (geneSymbols.length === 0) {
              document
                .getElementById("query-neighborhood-localdatabase-gene-symbols")
                .focus();
              return;
            }
            // geneSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
            geneSymbols = geneSymbols.replace(/[^a-zA-Z0-9_\[\]\-\n\t ]/g, "").trim();
            if (geneSymbols.length === 0) {
              $(self.el).modal("toggle");
              new PromptInvalidQueryView({
                el: "#prompt-invalidQuery-table",
              }).render();
              return;
            }
            if (self.currentQueryParameters.lengthLimit > 2) {
              $(self.el).modal("toggle");
              new PromptInvalidLengthLimitView({
                el: "#prompt-invalidLengthLimit-table",
              }).render();
              document
                .getElementById("query-neighborhood-localdatabase-length-limit")
                .focus();
              return;
            }
            var geneSymbolsArray = geneSymbols
              .replaceAll("\n", " ")
              // .replaceAll("\t", " ")
              .split(" ");
            var lengthLimit = self.currentQueryParameters.lengthLimit;
            console.log("geneSymbolsArray", geneSymbolsArray);
            console.log("lengthLimit", lengthLimit);
            const {allowSimpleChemicalCloning, simpleChemicalCloningThreshold } = this._getCurrentTabCloningOptions();
            var result = await databaseUtilities.runNeighborhood(
              geneSymbolsArray,
              lengthLimit,
              allowSimpleChemicalCloning,
              simpleChemicalCloningThreshold
            );
            if (result && result.err) {
              $(self.el).modal("toggle");
              new PromptInvalidQueryView({
                el: "#prompt-invalidQuery-table",
              }).render();
              return;
            }
            $(self.el).modal("toggle");
          }

          if (cy.nodes().length != 0) {
            new PromptConfirmationView({
              el: "#prompt-confirmation-table",
            }).render(sendNeighborhoodQuery);
          } else {
            sendNeighborhoodQuery();
          }
        }
      );

    $(document)
      .off("click", "#cancel-query-neighborhood-localdatabase")
      .on("click", "#cancel-query-neighborhood-localdatabase", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Paths Between Query view for the Sample Application.
 */
var PathsBetweenQueryView = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template($("#query-pathsbetween-template").html());
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template($("#query-pathsbetween-template").html());
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "PathsBetween";

    $(document)
      .off("click", "#save-query-pathsbetween")
      .on("click", "#save-query-pathsbetween", async function (evt) {
        // use active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the associated cy instance
        var cy = chiseInstance.getCy();

        self.currentQueryParameters.geneSymbols = document.getElementById(
          "query-pathsbetween-gene-symbols"
        ).value;
        self.currentQueryParameters.lengthLimit = Number(
          document.getElementById("query-pathsbetween-length-limit").value
        );
        var removeDisconnected = document.getElementById(
          "query-pathsbetween-checkbox"
        ).checked;
        var removeRedundant = document.getElementById(
          "query-pathsbetween-redundant-checkbox"
        ).checked;

        var geneSymbols = self.currentQueryParameters.geneSymbols.trim();
        if (geneSymbols.length === 0) {
          document.getElementById("query-pathsbetween-gene-symbols").focus();
          return;
        }
        // geneSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
        geneSymbols = geneSymbols.replace(/[^a-zA-Z0-9\-\n\t ]/g, "").trim();
        if (geneSymbols.length === 0) {
          $(self.el).modal("toggle");
          new PromptInvalidQueryView({
            el: "#prompt-invalidQuery-table",
          }).render();
          return;
        }
        if (self.currentQueryParameters.lengthLimit > 3) {
          $(self.el).modal("toggle");
          new PromptInvalidLengthLimitView({
            el: "#prompt-invalidLengthLimit-table",
          }).render();
          document.getElementById("query-pathsbetween-length-limit").focus();
          return;
        }

        var geneSymbolsArray = geneSymbols
          .replaceAll("\n", " ")
          .replaceAll("\t", " ")
          .split(" ");

        // Check if duplicate symbols are given or not
        if (handleDuplicateGenes(geneSymbolsArray)) {
          return;
        }

        var queryURL =
          "http://www.pathwaycommons.org/pc2/graph?format=SBGN&kind=PATHSBETWEEN&limit=" +
          self.currentQueryParameters.lengthLimit;
        var geneSymbolsArray = geneSymbols
          .replaceAll("\n", " ")
          .replaceAll("\t", " ")
          .split(" ");
        var filename = "";
        var sources = "";
        for (var i = 0; i < geneSymbolsArray.length; i++) {
          var currentGeneSymbol = geneSymbolsArray[i];
          if (
            currentGeneSymbol.length == 0 ||
            currentGeneSymbol == " " ||
            currentGeneSymbol == "\n" ||
            currentGeneSymbol == "\t"
          ) {
            continue;
          }
          sources = sources + "&source=" + currentGeneSymbol;

          if (filename == "") {
            filename = currentGeneSymbol;
          } else {
            filename = filename + "_" + currentGeneSymbol;
          }
        }
        filename = filename + "_PATHSBETWEEN.nwt";
        queryURL = queryURL + sources;

        var pathsBetweenQueryHighlighting = function () {
          eles = cy.collection();
          geneSymbolsArray.forEach(function (gene) {
            eles.merge(
              cy.nodes().filter(function (ele) {
                if (
                  ele.data("label") &&
                  ele.data("label").toLowerCase().indexOf(gene.toLowerCase()) >=
                    0
                ) {
                  return true;
                }
                return false;
              })
            );
          });
          var x = cy
            .elements()
            .pathsBetween(
              eles,
              self.currentQueryParameters.lengthLimit,
              "UNDIRECTED"
            );
          cy.viewUtilities("get").highlight(x.resultEdges, 2);
          cy.viewUtilities("get").highlight(x.resultNodes, 2);
          cy.viewUtilities("get").highlight(eles, 3);
        };

        var sendPathsBetweenQuery = function () {
          var currentGeneralProperties = appUtilities.getScratch(
            cy,
            "currentGeneralProperties"
          );
          var currentInferNestingOnLoad =
            currentGeneralProperties.inferNestingOnLoad;
          var currentLayoutProperties = appUtilities.getScratch(
            cy,
            "currentLayoutProperties"
          );

          $.ajax({
            type: "get",
            url: "/utilities/testURL",
            data: { url: queryURL },
            success: function (data) {
              if (!data.error && data.response.statusCode == 200) {
                if (data.response.body !== "") {
                  var xml = $.parseXML(data.response.body);
                  console.log(chiseInstance.convertSbgnmlToJson(xml));
                  $(document).trigger("sbgnvizLoadFile", [filename, cy]);
                  currentGeneralProperties.inferNestingOnLoad = false;
                  chiseInstance.updateGraph(
                    chiseInstance.convertSbgnmlToJson(xml),
                    undefined,
                    currentLayoutProperties
                  );
                  currentGeneralProperties.inferNestingOnLoad =
                    currentInferNestingOnLoad;

                  if (removeRedundant)
                    appUtilities.removeDuplicateProcessesAfterQuery();
                  if (removeDisconnected)
                    appUtilities.removeDisconnectedNodesAfterQuery(
                      geneSymbolsArray
                    );
                  pathsBetweenQueryHighlighting();

                  $(document).trigger("sbgnvizLoadFileEnd", [filename, cy]);
                } else {
                  new PromptEmptyQueryResultView({
                    el: "#prompt-requestTimedOut-table",
                  }).render();
                }
              } else if (data.error) {
                let { code } = data.error;
                if (code === "ESOCKETTIMEDOUT") {
                  new PromptRequestTimedOutView({
                    el: "#prompt-requestTimedOut-table",
                  }).render();
                }
              } else if (!data.error && data.response.statusCode == 500) {
                new InternalServerError({
                  el: "#prompt-internal-server-table",
                }).render();
              } else {
                new PromptInvalidQueryView({
                  el: "#prompt-invalidQuery-table",
                }).render();
              }
              chiseInstance.endSpinner("paths-between-spinner");
            },
            error: function (xhr, options, err) {
              new PromptInvalidQueryView({
                el: "#prompt-invalidQuery-table",
              }).render();
              chiseInstance.endSpinner("paths-between-spinner");
            },
          });
        };

        var sendQueries = async function () {
          $(self.el).modal("toggle");
          chiseInstance.startSpinner("paths-between-spinner");
          // Check if the gene symbols that are added even exist in the database or not
          if (await handleGeneDoesNotExist(geneSymbolsArray)) {
            chiseInstance.endSpinner("paths-between-spinner");
            return;
          }

          sendPathsBetweenQuery();
        };

        if (cy.nodes().length != 0) {
          new PromptConfirmationView({
            el: "#prompt-confirmation-table",
          }).render(sendQueries);
        } else {
          sendQueries();
        }
      });

    $(document)
      .off("click", "#cancel-query-pathsbetween")
      .on("click", "#cancel-query-pathsbetween", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Paths Between Query view for the Sample Application.
 */
var PathsBetweenQueryViewLocalDB = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template(
      $("#query-pathsbetween-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template(
      $("#query-pathsbetween-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "PathsBetween in localDB";

    $(document)
      .off("click", "#save-query-pathsbetween-localdatabase")
      .on(
        "click",
        "#save-query-pathsbetween-localdatabase",
        async function (evt) {
          // use active chise instance
          var chiseInstance = appUtilities.getActiveChiseInstance();

          // use the associated cy instance
          const sendPathsBetweenQuery = async function () {

            self.currentQueryParameters.geneSymbols = document.getElementById(
              "query-pathsbetween-localdatabase-gene-symbols"
            ).value;
            self.currentQueryParameters.lengthLimit = Number(
              document.getElementById(
                "query-pathsbetween-localdatabase-length-limit"
              ).value
            );
            console.log(self.currentQueryParameters.lengthLimit);
            var geneSymbols = self.currentQueryParameters.geneSymbols.trim();
            if (geneSymbols.length === 0) {
              document
                .getElementById("query-pathsbetween-localdatabase-gene-symbols")
                .focus();
              return;
            }
            // geneSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
            geneSymbols = geneSymbols.replace(/[^a-zA-Z0-9_\[\]\-\n\t ]/g, "").trim();
            if (geneSymbols.length === 0) {
              $(self.el).modal("toggle");
              new PromptInvalidQueryView({
                el: "#prompt-invalidQuery-table",
              }).render();
              return;
            }
            if (self.currentQueryParameters.lengthLimit > 5) {
              $(self.el).modal("toggle");
              new PromptInvalidLengthLimitView({
                el: "#prompt-invalidLengthLimit-table",
              }).render();
              document
                .getElementById("query-pathsbetween-localdatabase-length-limit")
                .focus();
              return;
            }

            var geneSymbolsArray = geneSymbols
            .split(/[\n\t]+/)
                  .map(s => s.trim())
                  .filter(Boolean);
            
            // var geneSymbolsArray = geneSymbols.replaceAll("\n", " ").replaceAll("\t", " ").split(" ");
            var lengthLimit =  self.currentQueryParameters.lengthLimit
            console.log("geneSymbolsArray", geneSymbolsArray)
            console.log("lengthLimit", lengthLimit);
            const {allowSimpleChemicalCloning, simpleChemicalCloningThreshold } = databaseUtilities._getCurrentTabLocalDBMatchingOptions();
            var result = await databaseUtilities.runPathBetween(geneSymbolsArray,lengthLimit,allowSimpleChemicalCloning,simpleChemicalCloningThreshold);
            if (result && result.err)
            {
              $(self.el).modal('toggle');
              new PromptInvalidQueryView({el: '#prompt-invalidQuery-table'}).render(result.err,result.message);
              return;
            }
            $(self.el).modal('toggle');
          }
          if (cy.nodes().length != 0) {
            new PromptConfirmationView({
              el: "#prompt-confirmation-table",
            }).render(sendPathsBetweenQuery);
          } else {
            sendPathsBetweenQuery();
          }
          
        }
      );

    $(document)
      .off("click", "#cancel-query-pathsbetween-localdatabase")
      .on("click", "#cancel-query-pathsbetween-localdatabase", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Paths From To Query view for the Sample Application.
 */
var PathsFromToQueryView = Backbone.View.extend({
  defaultQueryParameters: {
    sourceSymbols: "",
    targetSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template($("#query-pathsfromto-template").html());
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template($("#query-pathsfromto-template").html());
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "PathsFromTo";

    $(document)
      .off("click", "#save-query-pathsfromto")
      .on("click", "#save-query-pathsfromto", async function (evt) {
        // use active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the associated cy instance
        var cy = chiseInstance.getCy();

        self.currentQueryParameters.sourceSymbols = document.getElementById(
          "query-pathsfromto-source-symbols"
        ).value;
        self.currentQueryParameters.targetSymbols = document.getElementById(
          "query-pathsfromto-target-symbols"
        ).value;
        self.currentQueryParameters.lengthLimit = Number(
          document.getElementById("query-pathsfromto-length-limit").value
        );
        var removeDisconnected = document.getElementById(
          "query-pathsfromto-checkbox"
        ).checked;
        var removeRedundant = document.getElementById(
          "query-pathsfromto-redundant-checkbox"
        ).checked;

        var sourceSymbols = self.currentQueryParameters.sourceSymbols.trim();
        if (sourceSymbols.length === 0) {
          document.getElementById("query-pathsfromto-source-symbols").focus();
          return;
        }
        // sourceSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
        sourceSymbols = sourceSymbols.replace(/[^a-zA-Z0-9\-\n\t ]/g, "").trim();
        if (sourceSymbols.length === 0) {
          $(self.el).modal("toggle");
          new PromptInvalidQueryView({
            el: "#prompt-invalidQuery-table",
          }).render();
          return;
        }

        var targetSymbols = self.currentQueryParameters.targetSymbols.trim();
        if (targetSymbols.length === 0) {
          document.getElementById("query-pathsfromto-target-symbols").focus();
          return;
        }
        // targetSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
        targetSymbols = targetSymbols.replace(/[^a-zA-Z0-9\-\n\t ]/g, "").trim();
        if (targetSymbols.length === 0) {
          $(self.el).modal("toggle");
          new PromptInvalidQueryView({
            el: "#prompt-invalidQuery-table",
          }).render();
          return;
        }

        if (self.currentQueryParameters.lengthLimit > 3) {
          $(self.el).modal("toggle");
          new PromptInvalidLengthLimitView({
            el: "#prompt-invalidLengthLimit-table",
          }).render();
          document.getElementById("query-pathsfromto-length-limit").focus();
          return;
        }

        var sourceSymbolsArray = sourceSymbols
          .replaceAll("\n", " ")
          .replaceAll("\t", " ")
          .split(" ");
        var targetSymbolsArray = targetSymbols
          .replaceAll("\n", " ")
          .replaceAll("\t", " ")
          .split(" ");

        // Check if duplicate symbols are given or not
        if (handleDuplicateGenes(sourceSymbolsArray)) {
          chiseInstance.endSpinner("paths-fromto-spinner");
          return;
        }

        var queryURL =
          "http://www.pathwaycommons.org/pc2/graph?format=SBGN&kind=PATHSFROMTO&limit=" +
          self.currentQueryParameters.lengthLimit;

        var filename = "";
        var sources = "";
        var targets = "";
        for (var i = 0; i < sourceSymbolsArray.length; i++) {
          var currentGeneSymbol = sourceSymbolsArray[i];
          if (
            currentGeneSymbol.length == 0 ||
            currentGeneSymbol == " " ||
            currentGeneSymbol == "\n" ||
            currentGeneSymbol == "\t"
          ) {
            continue;
          }
          sources = sources + "&source=" + currentGeneSymbol;

          if (filename == "") {
            filename = currentGeneSymbol;
          } else {
            filename = filename + "_" + currentGeneSymbol;
          }
        }
        for (var i = 0; i < targetSymbolsArray.length; i++) {
          var currentGeneSymbol = targetSymbolsArray[i];
          if (
            currentGeneSymbol.length == 0 ||
            currentGeneSymbol == " " ||
            currentGeneSymbol == "\n" ||
            currentGeneSymbol == "\t"
          ) {
            continue;
          }
          targets = targets + "&target=" + currentGeneSymbol;
          if (filename == "") {
            filename = currentGeneSymbol;
          } else {
            filename = filename + "_" + currentGeneSymbol;
          }
        }
        filename = filename + "_PATHSFROMTO.nwt";
        queryURL = queryURL + sources + targets;

        var pathsFromToQueryHighlighting = function () {
          source_eles = cy.collection();
          sourceSymbolsArray.forEach(function (gene) {
            source_eles.merge(
              cy.nodes().filter(function (ele) {
                if (
                  ele.data("label") &&
                  ele.data("label").toLowerCase().indexOf(gene.toLowerCase()) >=
                    0
                ) {
                  return true;
                }
                return false;
              })
            );
          });
          target_eles = cy.collection();
          targetSymbolsArray.forEach(function (gene) {
            target_eles.merge(
              cy.nodes().filter(function (ele) {
                if (
                  ele.data("label") &&
                  ele.data("label").toLowerCase().indexOf(gene.toLowerCase()) >=
                    0
                ) {
                  return true;
                }
                return false;
              })
            );
          });
          var x = cy
            .elements()
            .pathsFromTo(
              source_eles,
              target_eles,
              self.currentQueryParameters.lengthLimit,
              self.currentQueryParameters.lengthLimit,
              "UNDIRECTED"
            );
          cy.viewUtilities("get").highlight(x.edgesOnThePaths, 2);
          // cy.viewUtilities('get').highlight(x.nodesOnThePaths, 2);
          cy.viewUtilities("get").highlight(source_eles, 3);
          cy.viewUtilities("get").highlight(target_eles, 1);
        };

        var sendPathsFromToQuery = function () {
          var currentGeneralProperties = appUtilities.getScratch(
            cy,
            "currentGeneralProperties"
          );
          var currentInferNestingOnLoad =
            currentGeneralProperties.inferNestingOnLoad;
          var currentLayoutProperties = appUtilities.getScratch(
            cy,
            "currentLayoutProperties"
          );

          $.ajax({
            type: "get",
            url: "/utilities/testURL",
            data: { url: queryURL },
            success: function (data) {
              if (!data.error && data.response.statusCode == 200) {
                if (data.response.body !== "") {
                  var xml = $.parseXML(data.response.body);
                  $(document).trigger("sbgnvizLoadFile", [filename, cy]);
                  currentGeneralProperties.inferNestingOnLoad = false;
                  chiseInstance.updateGraph(
                    chiseInstance.convertSbgnmlToJson(xml),
                    undefined,
                    currentLayoutProperties
                  );
                  currentGeneralProperties.inferNestingOnLoad =
                    currentInferNestingOnLoad;

                  if (removeRedundant)
                    appUtilities.removeDuplicateProcessesAfterQuery();
                  if (removeDisconnected)
                    appUtilities.removeDisconnectedNodesAfterQuery(
                      sourceSymbolsArray.concat(targetSymbolsArray)
                    );
                  pathsFromToQueryHighlighting();

                  $(document).trigger("sbgnvizLoadFileEnd", [filename, cy]);
                } else {
                  new PromptEmptyQueryResultView({
                    el: "#prompt-emptyQueryResult-table",
                  }).render();
                }
              } else if (data.error) {
                let { code } = data.error;
                if (code === "ESOCKETTIMEDOUT") {
                  new PromptRequestTimedOutView({
                    el: "#prompt-requestTimedOut-table",
                  }).render();
                }
              } else if (!data.error && data.response.statusCode == 500) {
                new InternalServerError({
                  el: "#prompt-internal-server-table",
                }).render();
              } else {
                new PromptInvalidQueryView({
                  el: "#prompt-invalidQuery-table",
                }).render();
              }
              chiseInstance.endSpinner("paths-fromto-spinner");
            },
            error: function (xhr, options, err) {
              new PromptInvalidQueryView({
                el: "#prompt-invalidQuery-table",
              }).render();
              chiseInstance.endSpinner("paths-fromto-spinner");
            },
          });
        };

        var sendQueries = async function () {
          $(self.el).modal("toggle");
          // Check if the gene symbols that are added even exist in the database or not
          chiseInstance.startSpinner("paths-fromto-spinner");
          if (await handleGeneDoesNotExist(sourceSymbolsArray)) {
            chiseInstance.endSpinner("paths-fromto-spinner");
            return;
          }
          sendPathsFromToQuery();
        };

        if (cy.nodes().length != 0) {
          new PromptConfirmationView({
            el: "#prompt-confirmation-table",
          }).render(sendQueries);
        } else {
          sendQueries();
        }
      });

    $(document)
      .off("click", "#cancel-query-pathsfromto")
      .on("click", "#cancel-query-pathsfromto", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});


var MergeNodesErrorView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#merge-nodes-error-template").html());
  },
  render: function (message) {
    var self = this;
    self.template = _.template($("#merge-nodes-error-template").html());

    var param = {};
    param.message = message;
    self.template = self.template(param);

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#merge-nodes-error-confirm")
      .on("click", "#merge-nodes-error-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});


var SearchNodesView = Backbone.View.extend({
  events: {
    'click #sn-run': 'onRun'
  },

  // Edit this list as you like:
  classTypes: [
    { label: 'Macromolecule',   value: 'macromolecule' },
    { label: 'Simple Chemical', value: 'simple_chemical' },
    { label: 'Unspecified Entity',       value: 'unspecified_entity' },
    { label: 'Nucleic Acid Feature',       value: 'nucleic_acid_feature' },
    { label: 'Perturbing Agent',       value: 'perturbing_agent' },
    { label: 'Complex',         value: 'complex' },
    { label: 'Phenotype',       value: 'phenotype' },
    { label: 'Compartment',     value: 'compartment' },
    { label: 'Submap',         value: 'submap' },
    { label: 'Tag',         value: 'tag' }
  ],

  initialize: function () {
    this.templateFn = _.template($("#search-nodes-template").html());
    this.modalNs = this.cid;
  },

  render: function () {
    var html = this.templateFn({ modalId: this.modalNs });
    this.$el.html(html);
    this.$el.modal("show");
    PCdialog = "SearchNodes";

    // fill the class select from local list
    this.populateClassSelect();
    return this;
  },

  populateClassSelect: function () {
    var $sel = this.$('#sn-class');
    if (!$sel.length) return;

    // Reset and add the "Any" default
    $sel.empty().append(
      $('<option/>', { value: 'any', text: 'Any', selected: true })
    );

    // Add options from local array
    this.classTypes.forEach(function (ct) {
      if (!ct || !ct.value) return;
      $sel.append($('<option/>', { value: String(ct.value), text: String(ct.label || ct.value) }));
    });
  },

  // minimal inputs: class, label, mode
  getParams: function () {
    var classType = (this.$('#sn-class').val() || 'any').trim();
    var label     = (this.$('#sn-label').val() || '').trim() || 'any';
    var matchMode = (this.$('#sn-mode').val() || 'contains').trim();
    var mergeMode = this.$('#sn-merge')[0].checked;
    return { classType: classType, label: label, matchMode: matchMode, options: {},mergeMode:mergeMode };
  },

  _getCurrentTabLocalDBMatchingOptions: function () {
    // console.log("current tab id is:",cy.container().id);
    var cy = appUtilities.getActiveCy();
    var generalProperties = appUtilities.getScratch(
      cy,
      "currentGeneralProperties"
    );
    return {
      allowSimpleChemicalCloning:generalProperties.allowSimpleChemicalCloning,
      simpleChemicalCloningThreshold: generalProperties.simpleChemicalCloningThreshold
    }
  },

  onRun: async function (e) {
    var runSearch = async () => {
      console.log("Checking run search");
      // e.preventDefault();
      var $btn = this.$('#sn-run').prop('disabled', true).text('Finding…');
      const {allowSimpleChemicalCloning:allowCloning,simpleChemicalCloningThreshold:cloningThreshold}
        = databaseUtilities._getCurrentTabLocalDBMatchingOptions();
      console.log("the options are:",allowCloning,cloningThreshold);
      // const allowCloning = appUtilities.localDbSettings.allowSimpleChemicalCloning;
      // const cloningThreshold = appUtilities.localDbSettings.simpleChemicalCloningThreshold;
      try {
        var p = this.getParams();
        // keep your existing call here:
        await databaseUtilities.runSearchNodesWithPaths({
          classType: p.classType,
          label:     p.label,
          matchMode: p.matchMode,
          options:   {},
          mergeMode: p.mergeMode
        },allowCloning,cloningThreshold);

        this.$el.modal("hide");
      } catch (err) {
        console.error('search failed:', err);
      } finally {
        $btn.prop('disabled', false).text('Find');
      }
    }
    // if (cy.nodes().length != 0) {
    //   new PromptConfirmationView({
    //     el: "#prompt-confirmation-table",
    //   }).render(runSearch);
    //   return;
    // }
    runSearch();  
  },

 
});




var MergeNodesView = Backbone.View.extend({
  events: {
    'change .label-radio': 'onLabelChoice',
    'change .multimer-node-radio': 'onMultimerNodeChoice',
    'change .state-var-check': 'onStateVarToggle',
    'change .unit-check': 'onUnitToggle',
    'change .child-check': 'onChildToggle',
    'click  .confirm-merge-btn': 'onConfirmMerge'
  },

  initialize: function () {
    this.templateFn = _.template($("#merge-nodes-template").html());
    this.modalNs = this.cid;
  },

  render: function (data) {
    const html = this.templateFn({ modalId: this.modalNs });
    this.$el.html(html);
    this.$el.modal("show");
    PCdialog = "MergeNodes";

    // Normalize incoming
    this.data  = data;
    this.nodes = data.nodes ? data.nodes.map((n) => n.data()) : [];
    this.edges = data.edges ? data.edges.map((e) => e.data()) : [];

    if (this.nodes.length !== 2) {
      this.nodes = [
        { id: null, label: '', class: '', multimer: false, stateVariables: [], unitsOfInformation: [] },
        { id: null, label: '', class: '', multimer: false, stateVariables: [], unitsOfInformation: [] }
      ];
    }

    console.log("MergeNodesView render", this.nodes, this.nodes[0], this.nodes[0].label);
    // --- Dynamic node header labels ---
    const leftLabel  = this.nodes[0].label || "Node 1";
    const rightLabel = this.nodes[1].label || "Node 2";
    this.$("#merge-node-header-left").text(leftLabel);
    this.$("#merge-node-header-right").text(rightLabel);

    // Type flags
    this.isCompartment = (this.nodes[0].class.split(' ')[0] === 'compartment');
    this.isComplex     = (this.nodes[0].class.split(' ')[0] === 'complex');
    this.showChildrenSection = this.isComplex;

    // Precompute (project helpers)
    this.nodes.forEach((node) => {
      node.stateVariables     = databaseUtilities.calculateState(node.statesandinfos) || [];
      node.unitsOfInformation = databaseUtilities.calculateInfo(node.statesandinfos) || [];
      node.units              = node.unitsOfInformation;
    });
    // this.showMultimerSection = this.nodes.every(n => !n.multimer);
    console.log(this.nodes[0],this.nodes[1]);
    this.nodeOneMultimer = this.nodes[0].class.split(' ').includes('multimer');
    this.nodeTwoMultimer = this.nodes[1].class.split(' ').includes('multimer');
    this.hideMultimerSection = this.nodeOneMultimer == this.nodeTwoMultimer;
    this.hideStateVarsSection = this.arraysEqualIgnoreOrder(this.nodes[0].stateVariables, this.nodes[1].stateVariables) || (this.nodes[0].stateVariables.length === 0 && this.nodes[1].stateVariables.length===0);
    console.log(this.arraysEqualIgnoreOrder(this.nodes[0].unitsOfInformation, this.nodes[1].unitsOfInformation),this.nodes[0].unitsOfInformation.length === 0,this.nodes[1].unitsOfInformation.length===0);
    this.hideUnitsSection = this.arraysEqualIgnoreOrder(this.nodes[0].unitsOfInformation, this.nodes[1].unitsOfInformation) || (this.nodes[0].unitsOfInformation.length === 0 && this.nodes[1].unitsOfInformation.length===0);

    

    // Build aux id maps
    this.auxMaps = [ this.buildAuxMaps(this.nodes[0]), this.buildAuxMaps(this.nodes[1]) ];

    // Cache container
    this.$container = this.$("#merge-modal-" + this.modalNs);

    // Prefill labels + multimer value radios
    this.$("#label-input-" + this.modalNs + "-0").val(this.nodes[0].label || '');
    this.$("#label-input-" + this.modalNs + "-1").val(this.nodes[1].label || '');
    this.$("input[name='multimer-value-" + this.modalNs + "-0'][value='" + String(!!this.nodes[0].multimer) + "']").prop('checked', true);
    this.$("input[name='multimer-value-" + this.modalNs + "-1'][value='" + String(!!this.nodes[1].multimer) + "']").prop('checked', true);

    // Render lists
    this.renderStateVars(0, this.nodes[0].stateVariables);
    this.renderStateVars(1, this.nodes[1].stateVariables);
    this.renderUnits(0, this.nodes[0].units);
    this.renderUnits(1, this.nodes[1].units);

    // Default selections
    var defaultLabelIdx = this.nodes[0].label ? 0 : (this.nodes[1].label ? 1 : 0);
    this.$("input[name='label-choice-" + this.modalNs + "'][value='" + defaultLabelIdx + "']").prop('checked', true);
    this.onLabelChoice({ currentTarget: this.$("input[name='label-choice-" + this.modalNs + "'][value='" + defaultLabelIdx + "']")[0] });

    this.$("input[name='multimer-node-" + this.modalNs + "'][value='0']").prop('checked', true);
    this.onMultimerNodeChoice({ currentTarget: this.$("input[name='multimer-node-" + this.modalNs + "'][value='0']")[0] });

    // Enable all item inputs by default
    [0,1].forEach(idx => {
      this.$('#state-vars-' + this.modalNs + '-' + idx + ' .list-group-item').each((_, el) => {
        const $el = $(el); $el.find('.state-var-check').prop('checked', true);
        $el.find('.sv-left, .sv-right').prop('disabled', false);
      });
      this.$('#units-' + this.modalNs + '-' + idx + ' .list-group-item').each((_, el) => {
        const $el = $(el); $el.find('.unit-check').prop('checked', true);
        $el.find('.unit-input').prop('disabled', false);
      });
    });

    // Compartment UI: hide multimer + state vars
    // this.applyCompartmentUIRules();

    // Complex UI: show children pickers
    if (this.isComplex) {
      this.ensureChildrenSection();
      this.childrenLists = [
        this.getChildrenForNode(this.nodes[0].id),
        this.getChildrenForNode(this.nodes[1].id)
      ];
      console.log("childrenLists:", this.childrenLists);
      this.renderChildren(0, this.childrenLists[0]);
      this.renderChildren(1, this.childrenLists[1]);
    }



    // Tag confirm button
    this.$("#confirm-merge-" + this.modalNs).addClass("confirm-merge-btn");
    if (!this.isComplex) this.$('#children-section-' + this.modalNs).hide();


    console.log("childrenLists:", this.childrenLists, this.hideMultimerSection, this.hideStateVarsSection, this.showUnitsSection);
    if(this.childrenLists && this.childrenLists.length==0) {
      this.$('#children-section-' + this.modalNs).hide();
    }
    if(this.hideMultimerSection) {
      console.log('hiding the multimer section');
      this.$('#multimer-section').hide();
    }
    if(this.hideStateVarsSection) {
      this.$('#state-vars-section').hide();
    }
    if(this.hideUnitsSection) {
      this.$('#units-section').hide();
    }
    return this;
  },

  arraysEqualIgnoreOrder:function(a, b) {
    if (a.length !== b.length) return false;
    const sortedA = [...a].sort();
    const sortedB = [...b].sort();
    return sortedA.every((val, i) => val === sortedB[i]);
  },

  /* ---------------- Helpers ---------------- */

  applyCompartmentUIRules: function () {
    if (!this.isCompartment) return;
    const ns = this.modalNs;

    const hideGroupOf = (selector) => {
      this.$(selector).each((_, el) => {
        const $el = $(el);
        const $grp = $el.closest('.form-group, .panel, .card, fieldset, .row, .col, .list-group, .form-section').first();
        if ($grp.length) $grp.hide(); else $el.hide();
      });
    };

    // Hide MULTIMER
    hideGroupOf("[name='multimer-node-" + ns + "']");
    hideGroupOf("[name^='multimer-value-" + ns + "-']");

    // Hide STATE VARS
    ["#state-vars-" + ns + "-0", "#state-vars-" + ns + "-1"].forEach((sel) => {
      const $box = this.$(sel);
      if ($box.length) $box.empty();
      hideGroupOf(sel);
    });

    this.$('.state-var-check, .sv-left, .sv-right').prop('disabled', true);
  },

  // Add a "Children" two-column section (Label 1 | Label 2) under units
  ensureChildrenSection: function () {
    const ns = this.modalNs;
    const id = `children-section-${ns}`;
    if (this.$('#' + id).length) return;

    const html = `
      <div id="${id}" class="children-section" style="margin-top:14px;">
        <div class="row" style="border-top:1px solid #eee; padding-top:10px;">
          <div class="col-xs-12">
            <strong>Children</strong>
          </div>
        </div>
        <div class="row" style="margin-top:6px;">
          <div class="col-xs-6">
            <div class="small text-muted" style="margin-bottom:4px;">Label 1</div>
            <div id="children-${ns}-0" class="list-group"></div>
          </div>
          <div class="col-xs-6" style="border-left:1px solid #e5e5e5;">
            <div class="small text-muted" style="margin-bottom:4px;">Label 2</div>
            <div id="children-${ns}-1" class="list-group"></div>
          </div>
        </div>
      </div>`;
    // Insert after the units block
    this.$container.append(html);
  },

  // Build maps from raw values -> aux ids for provenance
  buildAuxMaps: function(node) {
    const maps = { stateByKey: new Map(), unitByText: new Map() };
    (node.statesandinfos || []).forEach(aux => {
      if (aux.clazz === 'state variable') {
        const left  = (aux.state && aux.state.value)    || aux.value    || '';
        const right = (aux.state && aux.state.variable) || aux.variable || '';
        const key = (left + '@' + right);
        maps.stateByKey.set(key, { id: aux.id || null, left, right, raw: key });
      } else if (aux.clazz === 'unit of information') {
        const text = (aux.label && aux.label.text) || '';
        maps.unitByText.set(text, { id: aux.id || null, text });
      }
    });
    return maps;
  },

  // Children of a complex from Cy graph
  getChildrenForNode: function (nodeId) {
    try {
      const cy = appUtilities.getActiveChiseInstance().getCy();
      const parent = cy.getElementById(nodeId);
      if (!parent || !parent.length) return [];
      return parent.children('node').map(n => ({
        id: n.id(),
        label: n.data('label') || n.data('entityName') || n.id(),
        class: n.data('class') || ''
      }));
    } catch (e) {
      console.warn('getChildrenForNode failed:', e);
      return [];
    }
  },

  renderStateVars: function (nodeIdx, arr) {
    const container = this.$("#state-vars-" + this.modalNs + "-" + nodeIdx);
    container.empty();
    arr.forEach((raw, i) => {
      const parts = this.splitStateVar(raw);
      const base  = "sv-" + this.modalNs + "-" + nodeIdx + "-" + i;
      const hit   = this.auxMaps && this.auxMaps[nodeIdx] && this.auxMaps[nodeIdx].stateByKey.get(raw);
      const auxId = hit ? hit.id : null;
      const html =
        '<div class="list-group-item" data-from="'+nodeIdx+'" data-aux-id="'+_.escape(auxId || '')+'" data-index="'+i+'">' +
          '<div class="checkbox">' +
            '<label><input type="checkbox" class="state-var-check" id="'+base+'">' +
            '<div class="col-xs-6"><input type="text" class="form-control sv-left"  value="'+_.escape(parts.left)+'"  disabled></div>' +
            '<div class="col-xs-6"><input type="text" class="form-control sv-right" value="'+_.escape(parts.right)+'" disabled></div>' +
            '</label>' +
          '</div>' +
          '<div style="margin-top:6px;">' +
            
          '</div>' +
        '</div>';
      container.append(html);
    });
    if (arr.length === 0) container.append('<div class="list-group-item text-muted">None</div>');
  },

  renderUnits: function (nodeIdx, arr) {
    const container = this.$("#units-" + this.modalNs + "-" + nodeIdx);
    container.empty();
    arr.forEach((raw, i) => {
      const idAttr = "unit-" + this.modalNs + "-" + nodeIdx + "-" + i;
      const hit = this.auxMaps && this.auxMaps[nodeIdx] && this.auxMaps[nodeIdx].unitByText.get(raw);
      const auxId = hit ? hit.id : null;
      const html =
        '<div class="list-group-item" data-from="'+nodeIdx+'" data-aux-id="'+_.escape(auxId || '')+'" data-index="'+i+'">' +
          '<div class="checkbox">' +
            '<label class="value-label"><input type="checkbox" class="unit-check" id="'+idAttr+'">' +
            '<div class="col-xs-12">'+
              '<input type="text" class="form-control unit-input sv-left"  value="'+_.escape(raw)+'" disabled>' +
            '</div>'+
            '</label>' + 
          '</div>' +
        '</div>';
        // '<label><input type="checkbox" class="unit-check" id="'+idAttr+'"> ' + _.escape(raw) + '</label>' +
      container.append(html);
    });
    if (arr.length === 0) container.append('<div class="list-group-item text-muted">None</div>');
  },

  // Children UI
  renderChildren: function (nodeIdx, arr) {
    const container = this.$("#children-" + this.modalNs + "-" + nodeIdx);
    container.empty();
    arr.forEach((child, i) => {
      const idAttr = "child-" + this.modalNs + "-" + nodeIdx + "-" + i;
      const html =
        '<div class="list-group-item" data-from="'+nodeIdx+'" data-child-id="'+_.escape(child.id)+'" data-index="'+i+'">' +
          '<div class="checkbox">' +
            '<label><input type="checkbox" class="child-check" id="'+idAttr+'" checked> ' +
               ' <span class="text-muted small col-xs-12">'+ _.escape(child.label) +' (' + _.escape(child.class || 'node')[0].toUpperCase() + _.escape(child.class || 'node').substring(1).toLowerCase() + ')</span>' +
            '</label>' +
          '</div>' +
        '</div>';
      container.append(html);
    });
    if (arr.length === 0) container.append('<div class="list-group-item text-muted">No Members</div>');
  },

  splitStateVar: function (s) {
    const str = s || '';
    const idx = str.indexOf('@');
    if (idx < 0) return { left: str, right: '' };
    return { left: str.slice(0, idx), right: str.slice(idx + 1) };
  },

  /* ---------------- UI Handlers ---------------- */

  onLabelChoice: function (e) {
    const chosen = String($(e.currentTarget).val()); // "0" | "1"
    this.$('.label-input').prop('disabled', true);
    this.$('#label-input-' + this.modalNs + '-' + chosen).prop('disabled', false).focus();
  },

  onMultimerNodeChoice: function (e) {
    if (this.isCompartment) return;
    const chosen = String($(e.currentTarget).val()); // "0" | "1"
    this.$("input[name='multimer-value-" + this.modalNs + "-0']").prop('disabled', true);
    this.$("input[name='multimer-value-" + this.modalNs + "-1']").prop('disabled', true);
    this.$("input[name='multimer-value-" + this.modalNs + "-" + chosen + "']").prop('disabled', false);
  },

  onStateVarToggle: function (e) {
    if (this.isCompartment) return;
    const $item = $(e.currentTarget).closest('.list-group-item');
    const enabled = $(e.currentTarget).is(':checked');
    $('.sv-left, .sv-right', $item).prop('disabled', !enabled);
  },

  onUnitToggle: function (e) {
    const $item = $(e.currentTarget).closest('.list-group-item');
    const enabled = $(e.currentTarget).is(':checked');
    $('.unit-input', $item).prop('disabled', !enabled);
  },

  onChildToggle: function (/* e */) {
    // Nothing special; read state in onConfirmMerge
  },

  /* ---------------- Confirm Merge ---------------- */

  onConfirmMerge: async function () {
    const sourceNodeIds = [ this.nodes[0].id, this.nodes[1].id ];
    const nodeClass     = this.nodes[0].class;
    this.isCompartment  = (nodeClass === 'compartment');
    this.isComplex      = (nodeClass === 'complex');

    // LABEL
    const labelChoice = this.$("input[name='label-choice-" + this.modalNs + "']:checked").val();
    const labelFrom   = (labelChoice === '0' || labelChoice === '1') ? Number(labelChoice) : 0;
    const labelVal    = (labelChoice === '0' || labelChoice === '1')
      ? this.$('#label-input-' + this.modalNs + '-' + labelChoice).val()
      : (this.nodes[0].label || '');

    // MULTIMER (ignored by compartments)
    let multimerVal = false;
    if (!this.isCompartment) {
      const multimerNode = this.$("input[name='multimer-node-" + this.modalNs + "']:checked").val();
      const multimerFrom = (multimerNode === '0' || multimerNode === '1') ? Number(multimerNode) : 0;
      const mv = this.$("input[name='multimer-value-" + this.modalNs + "-" + multimerFrom + "']:checked").val();
      multimerVal = (mv === 'true');
    }

    // STATE VARS (not for compartments)
    const chosenStateVars = [];
    if (!this.isCompartment) {
      [0,1].forEach(nodeIdx => {
        this.$('#state-vars-' + this.modalNs + '-' + nodeIdx + ' .list-group-item').each((_, el) => {
          const $el = $(el);
          if (!$el.find('.state-var-check').is(':checked')) return;
          const left  = ($el.find('.sv-left').val()  || '').trim();
          const right = ($el.find('.sv-right').val() || '').trim();
          const auxId = $el.attr('data-aux-id') || null;
          chosenStateVars.push({ id: auxId, from: nodeIdx, value: left + '@' + right, left, right });
        });
      });
    }

    // UNITS
    const chosenUnits = [];
    [0,1].forEach(nodeIdx => {
      this.$('#units-' + this.modalNs + '-' + nodeIdx + ' .list-group-item').each((_, el) => {
        const $el = $(el);
        if (!$el.find('.unit-check').is(':checked')) return;
        const text = ($el.find('.unit-input').val() || '').trim();
        const auxId = $el.attr('data-aux-id') || null;
        if (text) chosenUnits.push({ id: auxId, from: nodeIdx, value: text });
      });
    });

    // Complex-only: which children to keep
    let keepChildren = [];
    if (this.isComplex) {
      [0,1].forEach(nodeIdx => {
        this.$('#children-' + this.modalNs + '-' + nodeIdx + ' .list-group-item').each((_, el) => {
          const $el = $(el);
          if (!$el.find('.child-check').is(':checked')) return;
          const childId = $el.attr('data-child-id');
          if (childId) keepChildren.push(childId);
        });
      });
      // de-dupe
      keepChildren = Array.from(new Set(keepChildren));
    }

    // Edges: not used for compartments; used for EPN
    const keptEdges = (this.isCompartment || this.isComplex) ? [] : (this.edges || []).map(e => ({
      id: e.id, source: e.source, target: e.target, classes: e.class || '', data: e.data || {}
    }));

    const mergedPayload = {
      source: { nodeIds: sourceNodeIds },
      class: nodeClass || 'unspecified',
      selection: {
        label:    { value: labelVal, from: labelFrom },
        multimer: { value: multimerVal, from: 0 }
      },
      stateVariables:     this.isCompartment ? [] : chosenStateVars,
      unitsOfInformation: chosenUnits,
      edges: keptEdges,
      // NEW for complexes:
      keepChildren: this.isComplex ? keepChildren : []
    };

    // Choose backend
    const runMerge = this.isCompartment
      ? databaseUtilities.mergeCompartmentsToDatabase       // CALL custom.mergeCompartments
      : (this.isComplex
          ? databaseUtilities.mergeComplexesToDatabase      // CALL custom.mergeComplexes (you’ll add below)
          : databaseUtilities.pushMergedNodeToDatabase);    // CALL custom.mergeNodes

    const mergeResult = await runMerge(mergedPayload,);
    this.$el.modal('hide');

    if (!mergeResult || !mergeResult.result) {
      console.error("Merge failed or returned no result.", mergeResult);
      return;
    }

    const { mergedNode } = mergeResult.result;
    const mergedId = mergedNode && mergedNode.properties && mergedNode.properties.newtId;

    const nodeA = this.data.nodes[0];
    const nodeB = this.data.nodes[1];
    const posA = nodeA.position();
    const posB = nodeB.position();
    const midX = (posA.x + posB.x) / 2;
    const midY = (posA.y + posB.y) / 2;

    const animatePromise = (ele, aniParams, opts) =>
      new Promise((resolve) => ele.animate(aniParams, Object.assign({}, opts || {}, { complete: resolve })));

    nodeA.style({ "border-color": "#ff6600", "border-width": 4 });
    nodeB.style({ "border-color": "#ff6600", "border-width": 4 });

    await Promise.all([
      animatePromise(nodeA, { position: { x: midX - 15, y: midY } }, { duration: 700, easing: "ease-in-out" }),
      animatePromise(nodeB, { position: { x: midX + 15, y: midY } }, { duration: 700, easing: "ease-in-out" })
    ]);

    await Promise.all([
      animatePromise(nodeA, { style: { opacity: 0.2 } }, { duration: 400 }),
      animatePromise(nodeB, { style: { opacity: 0.2 } }, { duration: 400 })
    ]);

    // Add merged node first
    await databaseUtilities.pushNode(mergedNode, midX, midY);

    // Re-parent (compartment or complex)
    if (this.isCompartment || this.isComplex) {
      const chiseInstance = appUtilities.getActiveChiseInstance();
      const cy = chiseInstance.getCy();

      // Prefer server’s list (adoptedChildren). Fallback to local keepChildren for complexes.
      const adopted = (mergeResult.result.adoptedChildren && mergeResult.result.adoptedChildren.length)
        ? mergeResult.result.adoptedChildren
        : (this.isComplex ? keepChildren : []);

      adopted.forEach(childId => {
        const child = cy.getElementById(childId);
        if (child && child.length) {
          child.move({ parent: mergedId });
          child.data('parent', mergedId);
        }
      });
    }

    // Remove old parents last
    nodeA.remove();
    nodeB.remove();

    // Draw any rewired edges returned by the backend (EPN or COMPLEX)
    const rewired = (mergeResult.result && mergeResult.result.rewiredEdges) || [];
    if (rewired.length) {
      await databaseUtilities.pushEdges(rewired);
    }

    console.log("✅ Merge complete:", mergeResult);
  }
});



var DatabasePropertiesView = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
    title: "",
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template($("#push-active-tabs-template").html());
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: async function (data) {
    var self = this;
    var params = {
      title: "",
      geneSymbols: self.currentQueryParameters.geneSymbols,
      lengthLimit: self.currentQueryParameters.lengthLimit,
    };
    self.template = _.template($("#database-properties-template").html());
    self.template = self.template(params);
    $(self.el).html(self.template);

    function toTitleCase(str) {
      return str
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }

    var $nodeTableBody = this.$el.find("#database-node-count-table");
    var $edgeTableBody = this.$el.find("#database-edge-count-table");
    $nodeTableBody.empty();
    $edgeTableBody.empty();

    data.forEach(entry => {
      const formattedClass = toTitleCase(entry.class);
      const content = `<tr>
          <td><span class="add-on layout-text">${formattedClass}</span></td>
          <td><span class="add-on layout-text">${entry.count}</span></td>
        </tr>`
      if(entry.type==="node"){
        $nodeTableBody.append(content);
      }
      else{
        $edgeTableBody.append(content);
      }
    })
    $(self.el).modal("show");

    $(document)
      .off("click", "#cancel-push-active-tabs")
      .on("click", "#cancel-push-active-tabs", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});


var LoadEntireContentView = Backbone.View.extend({
    defaultQueryParameters: { title: "Load Entire Content" },

    initialize: function () {
      this.template = _.template($("#load-entire-content-template").html());
    },

    render: async function (enableCloning, cloneThreshold) {
      var self = this;
      var cy = appUtilities.getActiveCy();

      const canvasHasContent = cy && cy.elements().length > 0;
      console.log('canvas:',canvasHasContent);
      // 2) Canvas empty? Direct load (replace implicit)
      if (!canvasHasContent) {
        await databaseUtilities.getAllNodesAndEdgesFromDatabase(enableCloning, cloneThreshold);
        cy.undoRedo().do("changeMenu", {
          id: "fit-labels-to-nodes",
          type: "checkbox",
          property: "currentGeneralProperties.fitLabelsToNodes",
          value: true
        });
        return this;
      }

      // 3) Canvas has content → show modal
      $(self.el).html(self.template({ title: self.defaultQueryParameters.title }));
      $(self.el).modal("show");

      const doLoad = async function (mode) {
        try {
          if (mode === "REPLACE") {
            cy.startBatch();
            databaseUtilities.updateDBMaps([],[]);
            cy.elements().remove();
            cy.endBatch();
          }

          await databaseUtilities.getAllNodesAndEdgesFromDatabase(enableCloning, cloneThreshold);

          cy.undoRedo().do("changeMenu", {
            id: "fit-labels-to-nodes",
            type: "checkbox",
            property: "currentGeneralProperties.fitLabelsToNodes",
            value: true
          });
        } finally {
          $(self.el).modal("toggle");
        }
      };

      $(document)
        .off("click.loadAll", "#replace-load-entire-content")
        .on("click.loadAll", "#replace-load-entire-content", function () {
          doLoad("REPLACE");
        });

      $(document)
        .off("click.loadAll", "#merge-load-entire-content")
        .on("click.loadAll", "#merge-load-entire-content", function () {
          doLoad("MERGE");
        });

      $(document)
        .off("click.loadAll", "#cancel-load-entire-content")
        .on("click.loadAll", "#cancel-load-entire-content", function () {
          $(self.el).modal("toggle");
        });

      // Cleanup handlers when modal closes
      $(self.el)
        .off("hidden.bs.modal.loadAll")
        .on("hidden.bs.modal.loadAll", function () {
          $(document).off("click.loadAll");
        });

      return this;
    }
  });


// Local Databse push nodes
/**
 * Paths Between Query view for the Sample Application.
 */
var PushActiveTabsView = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
    title: "Push Active Tab Content",
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template($("#push-active-tabs-template").html());
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function (fileContent,title="Push Active Tab Content") {
    var self = this;
    var params = {
      title: title,
      geneSymbols: self.currentQueryParameters.geneSymbols,
      lengthLimit: self.currentQueryParameters.lengthLimit,
    };
    self.template = _.template($("#push-active-tabs-template").html());
    self.template = self.template(params);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "PathsBetween";
    $(document).off("click","#replace-push-active-tabs")
    .on("click","#replace-push-active-tabs",async function (evt){
      var chiseInstance = appUtilities.getActiveChiseInstance();
      var activeTabContent = fileContent!==undefined?fileContent:chiseInstance.createJsonFromSBGN();
      chiseInstance.startSpinner("push-active-tab-spinner");
      var result = await databaseUtilities.pushActiveContentToDatabase(activeTabContent,"REPLACE");
      chiseInstance.endSpinner("push-active-tab-spinner");
      $(self.el).modal("toggle");
      if(result!==null && result!==undefined){
        new PromptActiveTabPushError({
        el: "#active-tab-push-error-table",
        }).render(JSON.stringify(result));
      }
    });
    $(document)
      .off("click", "#merge-push-active-tabs")
      .on("click", "#merge-push-active-tabs", async function (evt) {
        var chiseInstance = appUtilities.getActiveChiseInstance();
        var activeTabContent = fileContent!==undefined?fileContent:chiseInstance.createJsonFromSBGN();
        chiseInstance.startSpinner("push-active-tab-spinner");
        var result = await databaseUtilities.pushActiveContentToDatabase(activeTabContent,"MERGE");
        chiseInstance.endSpinner("push-active-tab-spinner");
        if(result!==null && result!==undefined){
          new PromptActiveTabPushError({
          el: "#active-tab-push-error-table",
          }).render(JSON.stringify(result));
        }
        else{
          $(self.el).modal("toggle");
        }
      });

    $(document)
      .off("click", "#cancel-push-active-tabs")
      .on("click", "#cancel-push-active-tabs", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PathsFromToQueryViewLocalDB = Backbone.View.extend({
  defaultQueryParameters: {
    sourceSymbols: "",
    targetSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template(
      $("#query-pathsfromto-template-localdatabase").html()
    );
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template(
      $("#query-pathsfromto-template-localdatabase").html()
    );
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "PathsFromTo in localDB";
    $(document)
      .off("click", "#save-query-pathsfromto-localdatabase")
      .on(
        "click",
        "#save-query-pathsfromto-localdatabase",
        async function (evt) {
          var chiseInstance = appUtilities.getActiveChiseInstance();

          
          const sendPathsFromToLocalDBQuery=async()=>{

              self.currentQueryParameters.sourceSymbols = document.getElementById(
                "query-pathsfromto-source-symbols-localdatabase"
              ).value;
              self.currentQueryParameters.targetSymbols = document.getElementById(
                "query-pathsfromto-target-symbols-localdatabase"
              ).value;
              self.currentQueryParameters.lengthLimit = Number(
                document.getElementById(
                  "query-pathsfromto-length-limit-localdatabase"
                ).value
              );

              var sourceSymbols = self.currentQueryParameters.sourceSymbols.trim();
              if (sourceSymbols.length === 0) {
                document
                  .getElementById("query-pathsfromto-source-symbols-localdatabase")
                  .focus();
                return;
              }
              // sourceSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
              sourceSymbols = sourceSymbols
                .replace(/[^a-zA-Z0-9_\-\n\t ]/g, "")
                .trim();
                console.log("cleaned sourceSymbols:", sourceSymbols);
              if (sourceSymbols.length === 0) {
                $(self.el).modal("toggle");
                new PromptInvalidQueryView({
                  el: "#prompt-invalidQuery-table",
                }).render();
                return;
              }

              var targetSymbols = self.currentQueryParameters.targetSymbols.trim();
              if (targetSymbols.length === 0) {
                document
                  .getElementById("query-pathsfromto-target-symbols-localdatabase")
                  .focus();
                return;
              }
              // targetSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
              targetSymbols = targetSymbols
                .replace(/[^a-zA-Z0-9_\[\]\-\n\t ]/g, "")
                .trim();
              if (targetSymbols.length === 0) {
                $(self.el).modal("toggle");
                new PromptInvalidQueryView({
                  el: "#prompt-invalidQuery-table",
                }).render();
                return;
              }

              if (self.currentQueryParameters.lengthLimit > 3) {
                $(self.el).modal("toggle");
                new PromptInvalidLengthLimitView({
                  el: "#prompt-invalidLengthLimit-table",
                }).render();
                document.getElementById("query-pathsfromto-length-limit").focus();
                return;
              }

              var sourceSymbolsArray = sourceSymbols
                  .split(/[\n\t]+/)
                  .map(s => s.trim())
                  .filter(Boolean);
              var targetSymbolsArray = targetSymbols
                  .split(/[\n\t]+/)
                  .map(s => s.trim())
                  .filter(Boolean);
              console.log("sourceSymbolsArray", sourceSymbolsArray);
              console.log("targetSymbolsArray", targetSymbolsArray);
              const {allowSimpleChemicalCloning, simpleChemicalCloningThreshold } = databaseUtilities._getCurrentTabLocalDBMatchingOptions();
              var lengthLimit = self.currentQueryParameters.lengthLimit;
              var result = await databaseUtilities.runPathsFromTo(
                sourceSymbolsArray,
                targetSymbols,
                lengthLimit,
                allowSimpleChemicalCloning,
                simpleChemicalCloningThreshold
              );
              console.log("resultFromDb", result);
              if (result && result.err) {
                $(self.el).modal("toggle");
                new PromptInvalidQueryView({
                  el: "#prompt-invalidQuery-table",
                }).render(result.err, result.message);
                return;
              }
              $(self.el).modal("toggle");
          }

          if (cy.nodes().length != 0) {
            new PromptConfirmationView({
              el: "#prompt-confirmation-table",
            }).render(sendPathsFromToLocalDBQuery);
          } else {
            sendPathsFromToLocalDBQuery();
          }
        }
      );

    $(document)
      .off("click", "#cancel-query-pathsfromto-localdatabase")
      .on("click", "#cancel-query-pathsfromto-localdatabase", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Common Stream Query view for the Sample Application.
 */
var CommonStreamQueryView = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template($("#query-commonstream-template").html());
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template($("#query-commonstream-template").html());
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "CommonStream";

    $(document)
      .off("click", "#save-query-commonstream")
      .on("click", "#save-query-commonstream", async function (evt) {
        // use active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the associated cy instance
        var cy = chiseInstance.getCy();

        self.currentQueryParameters.geneSymbols = document.getElementById(
          "query-commonstream-gene-symbols"
        ).value;
        self.currentQueryParameters.lengthLimit = Number(
          document.getElementById("query-commonstream-length-limit").value
        );
        var removeDisconnected = document.getElementById(
          "query-commonstream-checkbox"
        ).checked;
        var removeRedundant = document.getElementById(
          "query-commonstream-redundant-checkbox"
        ).checked;

        var geneSymbols = self.currentQueryParameters.geneSymbols.trim();
        if (geneSymbols.length === 0) {
          document.getElementById("query-commonstream-gene-symbols").focus();
          return;
        }
        // geneSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
        geneSymbols = geneSymbols.replace(/[^a-zA-Z0-9\-\n\t ]/g, "").trim();
        if (geneSymbols.length === 0) {
          $(self.el).modal("toggle");
          new PromptInvalidQueryView({
            el: "#prompt-invalidQuery-table",
          }).render();
          return;
        }
        if (self.currentQueryParameters.lengthLimit > 3) {
          $(self.el).modal("toggle");
          new PromptInvalidLengthLimitView({
            el: "#prompt-invalidLengthLimit-table",
          }).render();
          document.getElementById("query-commonstream-length-limit").focus();
          return;
        }

        var geneSymbolsArray = geneSymbols
          .replaceAll("\n", " ")
          .replaceAll("\t", " ")
          .split(" ");

        // Check if duplicate symbols are given or not
        if (handleDuplicateGenes(geneSymbolsArray)) {
          return;
        }

        var queryURL =
          "http://www.pathwaycommons.org/pc2/graph?format=SBGN&kind=COMMONSTREAM&limit=" +
          self.currentQueryParameters.lengthLimit;
        var filename = "";
        var sources = "";
        for (var i = 0; i < geneSymbolsArray.length; i++) {
          var currentGeneSymbol = geneSymbolsArray[i];
          if (
            currentGeneSymbol.length == 0 ||
            currentGeneSymbol == " " ||
            currentGeneSymbol == "\n" ||
            currentGeneSymbol == "\t"
          ) {
            continue;
          }
          sources = sources + "&source=" + currentGeneSymbol;

          if (filename == "") {
            filename = currentGeneSymbol;
          } else {
            filename = filename + "_" + currentGeneSymbol;
          }
        }
        filename = filename + "_COMMONSTREAM.nwt";
        queryURL = queryURL + sources;

        var commonStreamHighlighting = function () {
          eles = cy.collection();
          geneSymbolsArray.forEach(function (gene) {
            eles.merge(
              cy.nodes().filter(function (ele) {
                if (
                  ele.data("label") &&
                  ele.data("label").toLowerCase().indexOf(gene.toLowerCase()) >=
                    0
                ) {
                  return true;
                }
                return false;
              })
            );
          });
          var x = cy
            .elements()
            .commonStream(
              eles,
              self.currentQueryParameters.lengthLimit,
              "BOTHSTREAM"
            );
          cy.viewUtilities("get").highlight(x.nodesOnPath, 2);
          cy.viewUtilities("get").highlight(x.edgesOnPath, 2);
          cy.viewUtilities("get").highlight(x.commonNodes, 1);
          cy.viewUtilities("get").highlight(eles, 3);
        };

        var sendCommonStreamQuery = function () {
          var currentGeneralProperties = appUtilities.getScratch(
            cy,
            "currentGeneralProperties"
          );
          var currentInferNestingOnLoad =
            currentGeneralProperties.inferNestingOnLoad;
          var currentLayoutProperties = appUtilities.getScratch(
            cy,
            "currentLayoutProperties"
          );

          $.ajax({
            type: "get",
            url: "/utilities/testURL",
            data: { url: queryURL },
            success: function (data) {
              if (!data.error && data.response.statusCode == 200) {
                if (data.response.body !== "") {
                  var xml = $.parseXML(data.response.body);
                  $(document).trigger("sbgnvizLoadFile", [filename, cy]);
                  currentGeneralProperties.inferNestingOnLoad = false;
                  console.log(chiseInstance.convertSbgnmlToJson(xml));
                  chiseInstance.updateGraph(
                    chiseInstance.convertSbgnmlToJson(xml),
                    undefined,
                    currentLayoutProperties
                  );
                  currentGeneralProperties.inferNestingOnLoad =
                    currentInferNestingOnLoad;

                  if (removeRedundant)
                    appUtilities.removeDuplicateProcessesAfterQuery();
                  if (removeDisconnected)
                    appUtilities.removeDisconnectedNodesAfterQuery(
                      geneSymbolsArray
                    );
                  commonStreamHighlighting();

                  $(document).trigger("sbgnvizLoadFileEnd", [filename, cy]);
                } else {
                  new PromptEmptyQueryResultView({
                    el: "#prompt-emptyQueryResult-table",
                  }).render();
                }
              } else if (data.error) {
                let { code } = data.error;
                if (code === "ESOCKETTIMEDOUT") {
                  new PromptRequestTimedOutView({
                    el: "#prompt-requestTimedOut-table",
                  }).render();
                }
              } else if (!data.error && data.response.statusCode == 500) {
                new InternalServerError({
                  el: "#prompt-internal-server-table",
                }).render();
              } else {
                new PromptInvalidQueryView({
                  el: "#prompt-invalidQuery-table",
                }).render();
              }
              chiseInstance.endSpinner("common-stream-spinner");
            },
            error: function (xhr, options, err) {
              new PromptInvalidQueryView({
                el: "#prompt-invalidQuery-table",
              }).render();
              chiseInstance.endSpinner("common-stream-spinner");
            },
          });
        };

        var sendQueries = async function () {
          $(self.el).modal("toggle");
          chiseInstance.startSpinner("common-stream-spinner");
          // Check if the gene symbols that are added even exist in the database or not
          if (await handleGeneDoesNotExist(geneSymbolsArray)) {
            chiseInstance.endSpinner("common-stream-spinner");
            return;
          }
          sendCommonStreamQuery();
        };

        if (cy.nodes().length != 0) {
          new PromptConfirmationView({
            el: "#prompt-confirmation-table",
          }).render(sendQueries);
        } else {
          sendQueries();
        }
      });

    $(document)
      .off("click", "#cancel-query-commonstream")
      .on("click", "#cancel-query-commonstream", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Common Stream Query view for the querying local database.
 */
var CommonStreamQueryViewLocalDB = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template(
      $("#query-commonstream-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template(
      $("#query-commonstream-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "CommonStream in localDB";

    $(document)
      .off("click", "#save-query-commonstream-localdatabase")
      .on(
        "click",
        "#save-query-commonstream-localdatabase",
        async function (evt) {
          // use active chise instance
          var chiseInstance = appUtilities.getActiveChiseInstance();


          const sendCommonStreamLocalDBQuery = async () => {

            self.currentQueryParameters.geneSymbols = document.getElementById(
              "query-commonstream-localdatabase-gene-symbols"
            ).value;
            self.currentQueryParameters.lengthLimit = Number(
              document.getElementById(
                "query-commonstream-localdatabase-length-limit"
              ).value
            );

            var geneSymbols = self.currentQueryParameters.geneSymbols.trim();
            if (geneSymbols.length === 0) {
              document
                .getElementById("query-commonstream-localdatabase-gene-symbols")
                .focus();
              return;
            }
            // geneSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
            geneSymbols = geneSymbols.replace(/[^a-zA-Z0-9_\[\]\-\n\t ]/g, "").trim();
            if (geneSymbols.length === 0) {
              $(self.el).modal("toggle");
              new PromptInvalidQueryView({
                el: "#prompt-invalidQuery-table",
              }).render();
              return;
            }
            if (self.currentQueryParameters.lengthLimit > 3) {
              $(self.el).modal("toggle");
              new PromptInvalidLengthLimitView({
                el: "#prompt-invalidLengthLimit-table",
              }).render();
              document
                .getElementById("query-commonstream-localdatabase-length-limit")
                .focus();
              return;
            }
            var geneSymbolsArray = geneSymbols
              .split(/[\n\t]+/)
                  .map(s => s.trim())
                  .filter(Boolean);
            //$(self.el).modal('toggle');

            var lengthLimit = self.currentQueryParameters.lengthLimit;
            console.log("geneSymbolsArray", geneSymbolsArray);
            console.log("lengthLimit", lengthLimit);
            const {allowSimpleChemicalCloning, simpleChemicalCloningThreshold } = databaseUtilities._getCurrentTabLocalDBMatchingOptions();
            var result = await databaseUtilities.runCommonStream(
              geneSymbolsArray,
              lengthLimit,
              -1,
              allowSimpleChemicalCloning,
              simpleChemicalCloningThreshold
            );
            console.log("resultFromDb", result);
            if (result && result.err) {
              $(self.el).modal("toggle");
              new PromptInvalidQueryView({
                el: "#prompt-invalidQuery-table",
              }).render(result.err,result.message);
              return;
            }
            $(self.el).modal("toggle");
          }

          if (cy.nodes().length != 0) {
            new PromptConfirmationView({
              el: "#prompt-confirmation-table",
            }).render(sendCommonStreamLocalDBQuery);
          } else {
            sendCommonStreamLocalDBQuery();
          }
        }
      );

    $(document)
      .off("click", "#cancel-query-commonstream-localdatabase")
      .on("click", "#cancel-query-commonstream-localdatabase", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Up Stream Query view for the querying local database.
 */
var UpStreamQueryViewLocalDB = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template(
      $("#query-upstream-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template(
      $("#query-upstream-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "CommonStream";

    $(document)
      .off("click", "#save-query-upstream-localdatabase")
      .on("click", "#save-query-upstream-localdatabase", async function (evt) {
        // use active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        self.currentQueryParameters.geneSymbols = document.getElementById(
          "query-upstream-localdatabase-gene-symbols"
        ).value;
        self.currentQueryParameters.lengthLimit = Number(
          document.getElementById("query-upstream-localdatabase-length-limit")
            .value
        );

        var geneSymbols = self.currentQueryParameters.geneSymbols.trim();
        if (geneSymbols.length === 0) {
          document
            .getElementById("query-upstream-localdatabase-gene-symbols")
            .focus();
          return;
        }
        // geneSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
        geneSymbols = geneSymbols.replace(/[^a-zA-Z0-9\-\n\t ]/g, "").trim();
        if (geneSymbols.length === 0) {
          $(self.el).modal("toggle");
          new PromptInvalidQueryView({
            el: "#prompt-invalidQuery-table",
          }).render();
          return;
        }
        if (self.currentQueryParameters.lengthLimit > 3) {
          $(self.el).modal("toggle");
          new PromptInvalidLengthLimitView({
            el: "#prompt-invalidLengthLimit-table",
          }).render();
          document
            .getElementById("query-upstream-localdatabase-length-limit")
            .focus();
          return;
        }

        var geneSymbolsArray = geneSymbols
          .replaceAll("\n", " ")
          .replaceAll("\t", " ")
          .split(" ");
        var lengthLimit = self.currentQueryParameters.lengthLimit;
        console.log("geneSymbolsArray", geneSymbolsArray);
        console.log("lengthLimit", lengthLimit);
        const {allowSimpleChemicalCloning, simpleChemicalCloningThreshold } = databaseUtilities._getCurrentTabLocalDBMatchingOptions();
        var result = await databaseUtilities.runCommonStream(
          geneSymbolsArray,
          lengthLimit,
          1,
          allowSimpleChemicalCloning,
          simpleChemicalCloningThreshold
        );
        if (result && result.err) {
          $(self.el).modal("toggle");
          new PromptInvalidQueryView({
            el: "#prompt-invalidQuery-table",
          }).render();
          return;
        }
        console.log("resultFromDb", resultFromDb);
        $(self.el).modal("toggle");
      });

    $(document)
      .off("click", "#cancel-query-upstream-localdatabase")
      .on("click", "#cancel-query-upstream-localdatabase", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Down Stream Query view for the querying local database.
 */
var DownStreamQueryViewLocalDB = Backbone.View.extend({
  defaultQueryParameters: {
    geneSymbols: "",
    lengthLimit: 1,
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template(
      $("#query-downstream-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template(
      $("#query-downstream-localdatabase-template").html()
    );
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");
    PCdialog = "CommonStream";

    $(document)
      .off("click", "#save-query-downstream-localdatabase")
      .on(
        "click",
        "#save-query-downstream-localdatabase",
        async function (evt) {
          // use active chise instance
          var chiseInstance = appUtilities.getActiveChiseInstance();

          self.currentQueryParameters.geneSymbols = document.getElementById(
            "query-downstream-localdatabase-gene-symbols"
          ).value;
          self.currentQueryParameters.lengthLimit = Number(
            document.getElementById(
              "query-downstream-localdatabase-length-limit"
            ).value
          );

          var geneSymbols = self.currentQueryParameters.geneSymbols.trim();
          if (geneSymbols.length === 0) {
            document
              .getElementById("query-downstream-localdatabase-gene-symbols")
              .focus();
            return;
          }
          // geneSymbols is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
          geneSymbols = geneSymbols.replace(/[^a-zA-Z0-9\-\n\t ]/g, "").trim();
          if (geneSymbols.length === 0) {
            $(self.el).modal("toggle");
            new PromptInvalidQueryView({
              el: "#prompt-invalidQuery-table",
            }).render();
            return;
          }
          if (self.currentQueryParameters.lengthLimit > 3) {
            $(self.el).modal("toggle");
            new PromptInvalidLengthLimitView({
              el: "#prompt-invalidLengthLimit-table",
            }).render();
            document
              .getElementById("query-downstream-localdatabase-length-limit")
              .focus();
            return;
          }

          var geneSymbolsArray = geneSymbols
            .replaceAll("\n", " ")
            .replaceAll("\t", " ")
            .split(" ");
          var lengthLimit = self.currentQueryParameters.lengthLimit;
          console.log("geneSymbolsArray", geneSymbolsArray);
          console.log("lengthLimit", lengthLimit);
          const {allowSimpleChemicalCloning, simpleChemicalCloningThreshold } = databaseUtilities._getCurrentTabLocalDBMatchingOptions();
          var result = await databaseUtilities.runCommonStream(
            geneSymbolsArray,
            lengthLimit,
            1,
            allowSimpleChemicalCloning,
            simpleChemicalCloningThreshold
          );
          if (result && result.err) {
            $(self.el).modal("toggle");
            new PromptInvalidQueryView({
              el: "#prompt-invalidQuery-table",
            }).render();
            return;
          }
          console.log("resultFromDb", resultFromDb);
          $(self.el).modal("toggle");
        }
      );

    $(document)
      .off("click", "#cancel-query-downstream-localdatabase")
      .on("click", "#cancel-query-downstream-localdatabase", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Paths By URI Query view for the Sample Application.
 */
var PathsByURIQueryView = Backbone.View.extend({
  defaultQueryParameters: {
    URI: "",
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template($("#query-pathsbyURI-template").html());
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template($("#query-pathsbyURI-template").html());
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");

    $(document)
      .off("click", "#save-query-pathsbyURI")
      .on("click", "#save-query-pathsbyURI", function (evt) {
        // use the active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the associated cy instance
        var cy = chiseInstance.getCy();

        self.currentQueryParameters.URI = document.getElementById(
          "query-pathsbyURI-URI"
        ).value;
        var uri = self.currentQueryParameters.URI.trim();
        var removeDisconnected = document.getElementById(
          "query-pathsbyURI-checkbox"
        ).checked;
        var removeRedundant = document.getElementById(
          "query-pathsbyURI-redundant-checkbox"
        ).checked;

        if (uri.length === 0) {
          document.getElementById("query-pathsbyURI-URI").focus();
          return;
        }
        // uri is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
        uri = uri.replace(/[^a-zA-Z0-9:/.\-\n\t ]/g, "").trim();
        if (uri.length === 0) {
          $(self.el).modal("toggle");
          new PromptInvalidURIView({ el: "#prompt-invalidURI-table" }).render();
          return;
        }

        var queryURL =
          "http://www.pathwaycommons.org/pc2/get?uri=" + uri + "&format=SBGN";

        var filename = "";

        if (filename == "") {
          filename = uri;
        } else {
          filename = filename + "_" + uri;
        }
        filename = filename + "_URI.nwt";

        var sendPathsByURIQuery = function () {
          var currentGeneralProperties = appUtilities.getScratch(
            cy,
            "currentGeneralProperties"
          );
          var currentInferNestingOnLoad =
            currentGeneralProperties.inferNestingOnLoad;
          var currentLayoutProperties = appUtilities.getScratch(
            cy,
            "currentLayoutProperties"
          );

          chiseInstance.startSpinner("paths-byURI-spinner");
          $.ajax({
            type: "get",
            url: "/utilities/testURL",
            data: { url: queryURL },
            success: function (data) {
              if (!data.error && data.response.statusCode == 200) {
                if (data.response.body !== "") {
                  var xml = $.parseXML(data.response.body);
                  $(document).trigger("sbgnvizLoadFile", [filename, cy]);
                  currentGeneralProperties.inferNestingOnLoad = false;
                  chiseInstance.updateGraph(
                    chiseInstance.convertSbgnmlToJson(xml),
                    undefined,
                    currentLayoutProperties
                  );
                  currentGeneralProperties.inferNestingOnLoad =
                    currentInferNestingOnLoad;
                  if (removeRedundant)
                    appUtilities.removeDuplicateProcessesAfterQuery();
                  if (removeDisconnected)
                    appUtilities.removeDisconnectedNodesAfterQuery([]);
                  $(document).trigger("sbgnvizLoadFileEnd", [filename, cy]);
                } else {
                  new PromptEmptyQueryResultView({
                    el: "#prompt-emptyQueryResult-table",
                  }).render();
                }
              } else if (data.error) {
                let { code } = data.error;
                if (code === "ESOCKETTIMEDOUT") {
                  new PromptRequestTimedOutView({
                    el: "#prompt-requestTimedOut-table",
                  }).render();
                }
              } else if (!data.error && data.response.statusCode == 500) {
                new InternalServerError({
                  el: "#prompt-internal-server-table",
                }).render();
              } else {
                new PromptInvalidURIView({
                  el: "#prompt-invalidURI-table",
                }).render();
              }
              chiseInstance.endSpinner("paths-byURI-spinner");
            },
            error: function (xhr, options, err) {
              new PromptInvalidURIView({
                el: "#prompt-invalidURI-table",
              }).render();
              chiseInstance.endSpinner("paths-byURI-spinner");
            },
          });

          $(self.el).modal("toggle");
        };

        if (cy.nodes().length != 0) {
          new PromptConfirmationView({
            el: "#prompt-confirmation-table",
          }).render(sendPathsByURIQuery);
        } else {
          sendPathsByURIQuery();
        }
      });

    $(document)
      .off("click", "#cancel-query-pathsbyURI")
      .on("click", "#cancel-query-pathsbyURI", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Map By WPID Query view for the Sample Application.
 */
var MapByWPIDQueryView = Backbone.View.extend({
  defaultQueryParameters: {
    WPID: "",
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template($("#query-mapbyWPID-template").html());
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template($("#query-mapbyWPID-template").html());
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");

    $(document)
      .off("click", "#save-query-mapbyWPID")
      .on("click", "#save-query-mapbyWPID", function (evt) {
        // use the active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the associated cy instance
        var cy = chiseInstance.getCy();

        self.currentQueryParameters.WPID = document.getElementById(
          "query-mapbyWPID-WPID"
        ).value;
        var wpid = self.currentQueryParameters.WPID.trim();

        if (wpid.length === 0) {
          document.getElementById("query-mapbyWPID-WPID").focus();
          return;
        }
        // wpid is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
        wpid = wpid.replace(/[^a-zA-Z0-9:/.\-\n\t ]/g, "").trim();
        if (wpid.length === 0) {
          $(self.el).modal("toggle");
          new PromptInvalidWPIDView({
            el: "#prompt-invalidWPID-table",
          }).render();
          return;
        }

        var queryURL =
          "https://www.wikipathways.org/wikipathways-assets/pathways/" +
          wpid +
          "/" +
          wpid +
          ".gpml";

        var filename = "";

        if (filename == "") {
          filename = wpid;
        } else {
          filename = filename + "_" + wpid;
        }
        filename = filename + ".nwt";

        var sendMapByWPIDQuery = function () {
          var currentGeneralProperties = appUtilities.getScratch(
            cy,
            "currentGeneralProperties"
          );
          var currentInferNestingOnLoad =
            currentGeneralProperties.inferNestingOnLoad;

          chiseInstance.startSpinner("map-byWPID-spinner");
          $.ajax({
            type: "get",
            url: "/utilities/testURL",
            data: { url: queryURL },
            success: function (data) {
              if (!data.error && data.response.statusCode == 200) {
                if (data.response.body !== "") {
                  $(document).trigger("sbgnvizLoadFile", [filename, cy]);
                  currentGeneralProperties.inferNestingOnLoad = false;
                  chiseInstance.convertGpmlToSbgnml(
                    data.response.body,
                    async function (data) {
                      chiseInstance.loadSBGNMLText(
                        data.message,
                        false,
                        filename,
                        cy
                      );
                      chiseInstance.endSpinner("map-byWPID-spinner");
                    }
                  );
                  currentGeneralProperties.inferNestingOnLoad =
                    currentInferNestingOnLoad;
                  $(document).trigger("sbgnvizLoadFileEnd", [filename, cy]);
                } else {
                  new PromptEmptyQueryResultView({
                    el: "#prompt-emptyQueryResult-table",
                  }).render();
                }
              } else if (data.error) {
                let { code } = data.error;
                if (code === "ESOCKETTIMEDOUT") {
                  new PromptRequestTimedOutView({
                    el: "#prompt-requestTimedOut-table",
                  }).render();
                }
                chiseInstance.endSpinner("map-byWPID-spinner");
              } else if (!data.error && data.response.statusCode == 500) {
                new InternalServerError({
                  el: "#prompt-internal-server-table",
                }).render();
                chiseInstance.endSpinner("map-byWPID-spinner");
              } else {
                new PromptInvalidWPIDView({
                  el: "#prompt-invalidWPID-table",
                }).render();
                chiseInstance.endSpinner("map-byWPID-spinner");
              }
            },
            error: function (xhr, options, err) {
              new PromptInvalidWPIDView({
                el: "#prompt-invalidWPID-table",
              }).render();
              chiseInstance.endSpinner("map-byWPID-spinner");
            },
          });

          $(self.el).modal("toggle");
        };

        if (cy.nodes().length != 0) {
          new PromptConfirmationView({
            el: "#prompt-confirmation-table",
          }).render(sendMapByWPIDQuery);
        } else {
          sendMapByWPIDQuery();
        }
      });

    $(document)
      .off("click", "#cancel-query-mapbyWPID")
      .on("click", "#cancel-query-mapbyWPID", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/**
 * Map By Reactome ID Query view for the Sample Application.
 */
var MapByReactomeIDQueryView = Backbone.View.extend({
  defaultQueryParameters: {
    ReactomeID: "",
  },
  currentQueryParameters: null,
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.template = _.template($("#query-mapbyReactomeID-template").html());
    self.template = self.template(self.currentQueryParameters);
  },
  copyProperties: function () {
    this.currentQueryParameters = _.clone(this.defaultQueryParameters);
  },
  render: function () {
    var self = this;
    self.template = _.template($("#query-mapbyReactomeID-template").html());
    self.template = self.template(self.currentQueryParameters);
    $(self.el).html(self.template);

    $(self.el).modal("show");

    $(document)
      .off("click", "#save-query-mapbyReactomeID")
      .on("click", "#save-query-mapbyReactomeID", function (evt) {
        // use the active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the associated cy instance
        var cy = chiseInstance.getCy();

        self.currentQueryParameters.ReactomeID = document.getElementById(
          "query-mapbyReactomeID-ReactomeID"
        ).value;
        var reactomeid = self.currentQueryParameters.ReactomeID.trim();

        if (reactomeid.length === 0) {
          document.getElementById("query-mapbyReactomeID-ReactomeID").focus();
          return;
        }
        // reactomeid is cleaned up from undesired characters such as #,$,! etc. and spaces put before and after the string
        reactomeid = reactomeid.replace(/[^a-zA-Z0-9:/.\-\n\t ]/g, "").trim();
        if (reactomeid.length === 0) {
          $(self.el).modal("toggle");
          new PromptInvalidReactomeIDView({
            el: "#prompt-invalidReactomeID-table",
          }).render();
          return;
        }

        var queryURL =
          "https://reactome.org/ContentService/exporter/event/" +
          reactomeid +
          ".sbgn";

        var filename = "";

        if (filename == "") {
          filename = reactomeid;
        } else {
          filename = filename + "_" + reactomeid;
        }
        filename = filename + ".nwt";

        var sendMapByReactomeIDQuery = function () {
          var currentGeneralProperties = appUtilities.getScratch(
            cy,
            "currentGeneralProperties"
          );
          var currentInferNestingOnLoad =
            currentGeneralProperties.inferNestingOnLoad;
          var currentLayoutProperties = appUtilities.getScratch(
            cy,
            "currentLayoutProperties"
          );

          chiseInstance.startSpinner("map-byReactomeID-spinner");
          $.ajax({
            type: "get",
            url: "/utilities/testURL",
            data: { url: queryURL },
            success: function (data) {
              if (!data.error && data.response.statusCode == 200) {
                if (data.response.body !== "") {
                  var xml = $.parseXML(data.response.body);
                  $(document).trigger("sbgnvizLoadFile", [filename, cy]);
                  currentGeneralProperties.inferNestingOnLoad = true;
                  chiseInstance.updateGraph(
                    chiseInstance.convertSbgnmlToJson(xml),
                    undefined,
                    undefined
                  );
                  currentGeneralProperties.inferNestingOnLoad =
                    currentInferNestingOnLoad;
                  $(document).trigger("sbgnvizLoadFileEnd", [filename, cy]);
                  chiseInstance.endSpinner("map-byReactomeID-spinner");
                } else {
                  new PromptEmptyQueryResultView({
                    el: "#prompt-emptyQueryResult-table",
                  }).render();
                }
              } else if (data.error) {
                let { code } = data.error;
                if (code === "ESOCKETTIMEDOUT") {
                  new PromptRequestTimedOutView({
                    el: "#prompt-requestTimedOut-table",
                  }).render();
                }
                chiseInstance.endSpinner("map-byReactomeID-spinner");
              } else if (!data.error && data.response.statusCode == 500) {
                new InternalServerError({
                  el: "#prompt-internal-server-table",
                }).render();
                chiseInstance.endSpinner("map-byReactomeID-spinner");
              } else {
                new PromptInvalidReactomeIDView({
                  el: "#prompt-invalidReactomeID-table",
                }).render();
                chiseInstance.endSpinner("map-byReactomeID-spinner");
              }
            },
            error: function (xhr, options, err) {
              new PromptInvalidReactomeIDView({
                el: "#prompt-invalidReactomeID-table",
              }).render();
              chiseInstance.endSpinner("map-byReactomeID-spinner");
            },
          });

          $(self.el).modal("toggle");
        };

        if (cy.nodes().length != 0) {
          new PromptConfirmationView({
            el: "#prompt-confirmation-table",
          }).render(sendMapByReactomeIDQuery);
        } else {
          sendMapByReactomeIDQuery();
        }
      });

    $(document)
      .off("click", "#cancel-query-mapbyReactomeID")
      .on("click", "#cancel-query-mapbyReactomeID", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var sbmlKineticLawView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.localparams = null;
    self.template = _.template($("#sbml-kinetic-law-template").html());
    // self.template = self.template(self.currentQueryParameters);
  },
  render: function (node) {
    var self = this;
    self.template = _.template($("#sbml-kinetic-law-template").html());
    $(self.el).html(self.template);
    var nodeRow = document.getElementById("kinetic-law-nodes");
    node.connectedEdges().connectedNodes().difference(node).forEach((iterNode, idx) => {
      if(iterNode.same(node)){
        return;
      }
      var element = '<button id="kinetic-law-node-ele' + idx + '" class="btn btn-default" style="width:90px; margin-left:5px; margin-right:5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' 
        + (iterNode.data('label') || iterNode.data('id')) + '</button>';
      nodeRow.innerHTML += element;
      $(document).off("click", "#save-kinetic-law").on("click", "#kinetic-law-node-ele" + idx, function(evt) {
        var cursorStart = kineticLaw.selectionStart;
        var cursorEnd = kineticLaw.selectionEnd;
        var currentText = kineticLaw.value;
        var textBefore = currentText.substring(0, cursorStart);
        var textAfter  = currentText.substring(cursorEnd, currentText.length);
        var newText = (iterNode.data('label') || iterNode.data('id'));
        kineticLaw.value = (textBefore + newText + textAfter);
        kineticLaw.selectionStart = kineticLaw.selectionEnd = cursorStart + newText.length;
        kineticLaw.focus();
      });
    })
    $(self.el).modal("show");

    var chiseInstance = appUtilities.getActiveChiseInstance();
    var cy = chiseInstance.getCy();

    // Set up local parameters for conversion
    var localparams_n_to_id = null;
    var localparams_id_to_n = null;
    if (node.data('simulation') && node.data('simulation').localParameters) {
      localparams_n_to_id = {};
      localparams_id_to_n = {};
      node.data('simulation').localParameters.forEach(function(param) {
        if (param.name && param.id) {
          localparams_n_to_id[param.name] = param.id;
          localparams_id_to_n[param.id] = param.name;
        }
      });
    }

    var kineticLaw = document.getElementById('kinetic-law-field'); 
    var kineticLawRawText = node.data('simulation')['kineticLaw'] || "";
    kineticLaw.value = chiseInstance.convertIdsToNamesInFormula(kineticLawRawText, localparams_id_to_n);
    
    $(document)
    .off("click", "#save-kinetic-law")
    .on("click", "#save-kinetic-law", function(evt) {
      var kineticLawText = kineticLaw.value;
      node.data('simulation')['kineticLaw'] = chiseInstance.convertNamesToIdsInFormula(kineticLawText, localparams_n_to_id);
      $(document).trigger("kinetic-law-updated", [node]);
      $(self.el).modal("toggle");
    });

    $(document)
      .off("click", "#cancel-kinetic-law")
      .on("click", "#cancel-kinetic-law", function (evt) {
        $(self.el).modal("toggle");
      });
  }
});

/*
  There was a side effect of using this modal prompt when clicking on New.
  If the user would click on save, then the save box asking for the filename (FileSaveView) would appear
  but the map was already wiped at this point, so after setting the filename and clicking on save
  the user would end up saving an empty map.
  So this PromptSaveView isn't used for now, replaced by PromptConfirmationView.
*/
var PromptSaveView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-save-template").html());
  },
  render: function (afterFunction) {
    var self = this;
    self.template = _.template($("#prompt-save-template").html());
    $(self.el).html(self.template);

    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-save-accept")
      .on("click", "#prompt-save-accept", function (evt) {
        $("#save-as-sbgnml").trigger("click");
        afterFunction();
        $(self.el).modal("toggle");
      });

    $(document)
      .off("click", "#prompt-save-reject")
      .on("click", "#prompt-save-reject", function (evt) {
        afterFunction();
        $(self.el).modal("toggle");
      });

    $(document)
      .off("click", "#prompt-save-cancel")
      .on("click", "#prompt-save-cancel", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/*
  Ask for filename before saving and triggering the actual browser download popup.
*/
var FileSaveView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#file-save-template").html());
  },
  /*
    possibility to use different export format here in the future
    fileformat: sbgnml
    version: for sbgnml: 0.2, 0.3
  */
  render: function (fileformat, version, text) {
    var self = this;
    self.template = _.template($("#file-save-template").html());

    // Check for unsupported conversions
    mapType = appUtilities.getActiveChiseInstance().elementUtilities.mapType;
    var unsupportedConversions = {
      PD: ["sif", "sifLayout"],
      AF: ["sif", "sifLayout", "sbml", "celldesigner", "gpml"],
      HybridPDAF: ["sif", "sifLayout", "sbml", "celldesigner", "gpml"],
      SIF: ["sbgn", "sbml", "celldesigner", "gpml"],
      SBML: ["sif", "sifLayout", "gpml"],
      HybridAny: ["sbgn", "sif", "sifLayout", "sbml", "celldesigner", "gpml"],
    };

    if (
      unsupportedConversions[mapType] &&
      unsupportedConversions[mapType].includes(fileformat)
    ) {
      var exportErrorView = new ExportErrorView({ el: "#exportError-table" });
      exportErrorView.render();
      document.getElementById("export-error-message").innerText =
        "Not applicable for the current map type!";
      return;
    }

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $("#file-save-table").keyup(function (e) {
      if (
        e.which == 13 &&
        $(self.el).data("bs.modal").isShown &&
        !$("#file-save-accept").is(":focus") &&
        !$("#file-save-cancel").is(":focus")
      ) {
        $("#file-save-accept").click();
      }
    });

    var filename = document.getElementById("file-name").innerHTML;
    var fExt;
    switch (fileformat) {
      case "nwt":
        fExt = "nwt";
        break;
      case "sbgn":
        fExt = "sbgn";
        break;
      case "sbml":
        fExt = "sbml";
        break;
      case "gpml":
        fExt = "gpml";
        break;
      case "sif":
        fExt = "sif";
        break;
      case "sifLayout":
        fExt = "txt";
        break;
      case "png":
        fExt = "png";
        break;
      case "jpg":
        fExt = "jpg";
        break;
      case "svg":
        fExt = "svg";
        break;
      case "celldesigner":
      default:
        fExt = "xml";
        break;
    }

    filename = filename
      .substring(0, filename.lastIndexOf("."))
      .concat(".")
      .concat(fExt);
    $("#file-save-filename").val(filename);

    $(document)
      .off("click", "#file-save-accept")
      .on("click", "#file-save-accept", function (evt) {
        // use the active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the assocated cy instance
        var cy = chiseInstance.getCy();
        cy.elements().unselect();
        // get current general properties for cy
        var currentGeneralProperties = appUtilities.getScratch(
          cy,
          "currentGeneralProperties"
        );

        filename = $("#file-save-filename").val();
        // sifLayout and image export should not change the file name in UI
        if (
          fileformat != "sifLayout" &&
          fileformat != "png" &&
          fileformat != "jpg" &&
          fileformat != "svg"
        ) {
          appUtilities.setFileContent(filename);
        }

        if (fileformat === "sbgn" || fileformat === "nwt") {
          var renderInfo;
          var properties = jquery.extend(true, {}, currentGeneralProperties);
          delete properties.mapType; // already stored in sbgn file, no need to store in extension as property

          var saveAsFcn = chiseInstance.saveAsNwt;
          if (fileformat === "sbgn") {
            if (chiseInstance.elementUtilities.mapType === "SBML") {
              chiseInstance.saveAsSbgnmlForSBML(filename, function () {
                var promptSbmlConversionErrorView =
                  new PromptSbmlConversionErrorView({
                    el: "#prompt-sbmlConversionError-table",
                  });
                promptSbmlConversionErrorView.render();
                document.getElementById(
                  "file-conversion-error-message"
                ).innerText = "Conversion failed!";
              });
              $(self.el).modal("toggle");
              return;
            }
            saveAsFcn = chiseInstance.saveAsSbgnml;
          }

          var nodes, edges;

          if (fileformat === "sbgn") {
            if (chiseInstance.elementUtilities.mapType === "SIF") {
              properties.mapType = "Unknown";
            }

            nodes = cy.nodes().filter(function (node) {
              return !chiseInstance.elementUtilities.isSIFNode(node);
            });

            edges = cy.edges().filter(function (edge) {
              return (
                !chiseInstance.elementUtilities.isSIFEdge(edge) &&
                !chiseInstance.elementUtilities.isSIFNode(
                  edge.data("source")
                ) &&
                !chiseInstance.elementUtilities.isSIFNode(edge.data("target"))
              );
            });
          } else if (
            chiseInstance.elementUtilities.mapType === "SIF" &&
            properties.enableSIFTopologyGrouping
          ) {
            // get nodes and edges

            edges = cy.edges();
            var topologyGrouping = chiseInstance.sifTopologyGrouping;
            var metaEdges = topologyGrouping.getMetaEdges();
            metaEdges.forEach(function (edge) {
              edges = edges.union(edge.data("tg-to-restore"));
            });

            nodes = cy.nodes();
          }

          renderInfo = appUtilities.getAllStyles(cy, nodes, edges);

          // If the version is plain, exclude all extensions
          if (version === "plain") {
            saveAsFcn(filename, version, undefined, undefined, nodes, edges);
          }
          // If the version is plain3, write renderInfo but not map properties
          // which are specific to newt
          else if (version === "plain3") {
            saveAsFcn(filename, version, renderInfo, undefined, nodes, edges);
          } else {
            // Get annotation layers data for saving
            var annotationLayersData = null;
            if (window.annotationLayers) {
              annotationLayersData = window.annotationLayers.getAnnotationLayersData();
            }
            
            saveAsFcn(filename, version, renderInfo, properties, nodes, edges, annotationLayersData);
          }
        } else if (fileformat === "celldesigner") {
          if (mapType == "SBML") {
            chiseInstance.saveAsCellDesignerFromSbml(
              filename,
              function (data, errorMessage) {
                var exportError = new ExportErrorView({
                  el: "#exportError-table",
                });
                exportError.render();
                document.getElementById("export-error-message").innerText =
                  "SBML export failed. Please check if the map is valid!";
              }
            );
          } else if (mapType == "PD") {
            chiseInstance.saveAsCellDesigner(filename, function () {
              var promptFileConversionErrorView =
                new PromptFileConversionErrorView({
                  el: "#prompt-fileConversionError-table",
                });
              promptFileConversionErrorView.render();
              document.getElementById(
                "file-conversion-error-message"
              ).innerText = "Conversion failed.";
            });
          }
        } else if (fileformat === "sbml") {
          if (mapType === "PD") {
            chiseInstance.saveAsSbml(filename, function (data, errorMessage) {
              var promptSbmlConversionErrorView =
                new PromptSbmlConversionErrorView({
                  el: "#prompt-sbmlConversionError-table",
                });
              promptSbmlConversionErrorView.render(data, errorMessage);
            });
          } else if (mapType === "SBML") {
            chiseInstance.saveSbmlForSBML(
              filename,
              function (data, errorMessage) {
                var exportError = new ExportErrorView({
                  el: "#exportError-table",
                });
                exportError.render();
                document.getElementById("export-error-message").innerText =
                  "SBML export failed. Please check if the map is valid!";
              }
            );
          }
        } else if (fileformat === "gpml") {
          chiseInstance.saveAsGpml(filename, function (data, errorMessage) {
            var promptSbmlConversionErrorView =
              new PromptSbmlConversionErrorView({
                el: "#prompt-sbmlConversionError-table",
              });
            promptSbmlConversionErrorView.render(data, errorMessage);
          });
        } else if (fileformat === "sif") {
          chiseInstance.saveAsPlainSif(filename, true);
        } else if (fileformat === "sifLayout") {
          chiseInstance.exportLayoutData(filename, true);
        } else if (fileformat === "png") {
          var annotationLayers = require('./annotation-layers');
          annotationLayers.exportCompositePng(filename);
        } else if (fileformat === "jpg") {
          var annotationLayers = require('./annotation-layers');
          annotationLayers.exportCompositeJpg(filename)
        } else if (fileformat === "svg") {
          var annotationLayers = require('./annotation-layers');
          annotationLayers.exportCompositeSvg(filename);
        } else {
          // invalid file format provided
          console.error(
            "FileSaveView received unsupported file format: " + fileformat
          );
        }

        $(self.el).modal("toggle");
      });

    $(document)
      .off("click", "#file-save-cancel")
      .on("click", "#file-save-cancel", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

/*
  User Preferences View (Style, Map Properties, Layout etc)
*/
var SaveUserPreferencesView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#save-user-preferences-template").html());
  },

  render: function () {
    var self = this;
    self.template = _.template($("#save-user-preferences-template").html());
    var param = {};
    var stagedObjects = [];
    if (typeof appUtilities.stagedElementStyles !== "undefined") {
      appUtilities.stagedElementStyles.forEach(function (item, index) {
        stagedObjects.push(item["element"]);
      });
    }
    param.stagedObjects = stagedObjects;
    self.template = self.template(param);
    $(self.el).html(self.template);
    $(self.el).modal("show");

    $("#user-preferences-save-table").keyup(function (e) {
      if (
        e.which == 13 &&
        $(self.el).data("bs.modal").isShown &&
        !$("#save-user-preferences-accept").is(":focus") &&
        !$("#save-user-preferences-cancel").is(":focus")
      ) {
        $("#save-user-preferences-accept").click();
      }
    });

    var filename = document.getElementById("file-name").innerHTML;
    if (filename.lastIndexOf(".") != -1) {
      filename = filename.substring(0, filename.lastIndexOf("."));
    }
    filename = filename.concat(".newtp");

    $("#save-user-preferences-filename").val(filename);
    $("#save-user-prefrences-object-check")
      .off("change")
      .on("change", function () {
        if (
          document.getElementById("save-user-prefrences-object-check").checked
        ) {
          $(".save-preferences-object-styles").prop("checked", true);
          $(".save-preferences-object-styles").attr("disabled", "disabled");
        } else {
          $(".save-preferences-object-styles").prop("checked", false);

          $(".save-preferences-object-styles").removeAttr("disabled");
        }
      });

    $(document)
      .off("click", "#save-user-preferences-accept")
      .on("click", "#save-user-preferences-accept", function (evt) {
        // use active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the associated cy instance
        var cy = appUtilities.getActiveCy();
        var preferences = {};
        //get grid properties
        if (document.getElementById("user-prefrences-grid-check").checked) {
          var currentGridProperties = appUtilities.getScratch(
            cy,
            "currentGridProperties"
          );
          preferences.currentGridProperties = currentGridProperties;
        }

        // get currentGeneralProperties for cy
        if (document.getElementById("user-prefrences-map-check").checked) {
          preferences.currentGeneralProperties = {};
          var currentGeneralProperties = appUtilities.getScratch(
            cy,
            "currentGeneralProperties"
          );

          Object.keys(currentGeneralProperties).forEach(function (key, index) {
            if (
              currentGeneralProperties[key] !==
              appUtilities.defaultGeneralProperties[key]
            ) {
              preferences.currentGeneralProperties[key] =
                currentGeneralProperties[key];
            }
          });

          delete preferences.currentGeneralProperties.mapName;
          delete preferences.currentGeneralProperties.mapDescription;
        }

        if (document.getElementById("user-prefrences-layout-check").checked) {
          preferences.currentLayoutProperties = {};
          var currentLayoutProperties = appUtilities.getScratch(
            cy,
            "currentLayoutProperties"
          );

          Object.keys(currentLayoutProperties).forEach(function (key, index) {
            preferences.currentLayoutProperties[key] =
              currentLayoutProperties[key];
          });
        }

        preferences.elementsStyles = [];
        if (typeof appUtilities.stagedElementStyles !== "undefined") {
          appUtilities.stagedElementStyles.forEach(function (element) {
            if (
              document.getElementById(
                "user-prefrences-object-" + element["element"] + "-check"
              ).checked
            ) {
              preferences.elementsStyles.push(element);
            }
          });
        }

        var blob = new Blob([JSON.stringify(preferences, null, 2)], {
          type: "application/json",
        });
        filename = $("#save-user-preferences-filename").val();
        FileSaver.saveAs(blob, filename);
        $(self.el).modal("toggle");
      });

    $(document)
      .off("click", "#save-user-preferences-cancel")
      .on("click", "#save-user-preferences-cancel", function (evt) {
        $(self.el).modal("toggle");
      });
    return this;
  },
});

var LoadUserPreferencesView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#load-user-preferences-template").html());
  },
  render: function (param) {
    var self = this;
    self.template = _.template($("#load-user-preferences-template").html());
    self.template = self.template(param);
    $(self.el).html(self.template);
    $(self.el).modal("show");

    $("#user-preferences-load-table").keyup(function (e) {
      if (
        e.which == 13 &&
        $(self.el).data("bs.modal").isShown &&
        !$("#load-user-preferences-accept").is(":focus") &&
        !$("#load-user-preferences-cancel").is(":focus")
      ) {
        $("#load-user-preferences-accept").click();
      }
    });
    $("#load-user-prefrences-object-check")
      .off("change")
      .on("change", function () {
        if (
          document.getElementById("load-user-prefrences-object-check").checked
        ) {
          $(".load-preferences-object-styles").prop("checked", true);
          $(".load-preferences-object-styles").attr("disabled", "disabled");
        } else {
          $(".load-preferences-object-styles").prop("checked", false);

          $(".load-preferences-object-styles").removeAttr("disabled");
        }
      });
    $(document)
      .off("click", "#load-user-preferences-accept")
      .on("click", "#load-user-preferences-accept", function (evt) {
        var preferences = appUtilities.loadedUserPreferences;
        var cy = appUtilities.getActiveCy();
        var chiseInstance = appUtilities.getActiveChiseInstance();

        //apply grid properties if check
        if (
          document.getElementById("load-user-prefrences-grid-check").checked
        ) {
          if (typeof preferences.currentGridProperties !== "undefined") {
            var currentGridProperties = appUtilities.getScratch(
              cy,
              "currentGridProperties"
            );
            $.extend(currentGridProperties, preferences.currentGridProperties);
            appUtilities.setScratch(
              cy,
              currentGridProperties,
              "currentGridProperties"
            );

            cy.gridGuide({
              drawGrid: currentGridProperties.showGrid,
              gridColor: currentGridProperties.gridColor,
              snapToGridOnRelease: currentGridProperties.snapToGridOnRelease,
              snapToGridDuringDrag: currentGridProperties.snapToGridDuringDrag,
              snapToAlignmentLocationOnRelease:
                currentGridProperties.snapToAlignmentLocationOnRelease,
              snapToAlignmentLocationDuringDrag:
                currentGridProperties.snapToAlignmentLocationDuringDrag,
              gridSpacing: currentGridProperties.gridSize,
              resize: currentGridProperties.autoResizeNodes,
              geometricGuideline: currentGridProperties.showGeometricGuidelines,
              distributionGuidelines:
                currentGridProperties.showDistributionGuidelines,
              initPosAlignment: currentGridProperties.showInitPosAlignment,
              guidelinesTolerance: currentGridProperties.guidelineTolerance,
              guidelinesStyle: {
                initPosAlignmentLine:
                  currentGridProperties.initPosAlignmentLine,
                lineDash: currentGridProperties.lineDash,
                horizontalDistLine: currentGridProperties.horizontalDistLine,
                verticalDistLine: currentGridProperties.verticalDistLine,
                strokeStyle: currentGridProperties.guidelineColor,
                horizontalDistColor:
                  currentGridProperties.horizontalGuidelineColor,
                verticalDistColor: currentGridProperties.verticalGuidelineColor,
                initPosAlignmentColor:
                  currentGridProperties.initPosAlignmentColor,
                geometricGuidelineRange:
                  currentGridProperties.geometricAlignmentRange,
                range: currentGridProperties.distributionAlignmentRange,
              },
            });
          }
        }
        //apply layout properties if checked by user
        if (
          document.getElementById("load-user-prefrences-layout-check").checked
        ) {
          if (typeof preferences.currentLayoutProperties !== "undefined") {
            var currentLayoutProperties = appUtilities.getScratch(
              cy,
              "currentLayoutProperties"
            );
            $.extend(
              currentLayoutProperties,
              preferences.currentLayoutProperties
            );
            appUtilities.setScratch(
              cy,
              "currentLayoutProperties",
              currentLayoutProperties
            );
            if (appUtilities.mapTabRearrangementPanel) {
              appUtilities.mapTabRearrangementPanel.render();
            }
            $(document).trigger("saveLayout", cy);
          }
        }
        //apply map properties if checked by user
        if (document.getElementById("load-user-prefrences-map-check").checked) {
          if (typeof preferences.currentGeneralProperties !== "undefined") {
            var ur = cy.undoRedo();
            var actions = [];

            Object.keys(mapTabGeneralPanel.params).forEach(function (
              key,
              index
            ) {
              if (
                typeof preferences.currentGeneralProperties[key] !== "undefined"
              ) {
                mapTabGeneralPanel.params[key].value =
                  preferences.currentGeneralProperties[key];
                actions.push({
                  name: "changeMenu",
                  param: mapTabGeneralPanel.params[key],
                });

                if (key == "arrowScale") {
                  actions.push({
                    name: "changeCss",
                    param: {
                      eles: cy.edges(),
                      name: "arrow-scale",
                      valueMap: mapTabGeneralPanel.params.arrowScale.value,
                    },
                  });
                }
              }
            });

            Object.keys(mapTabLabelPanel.params).forEach(function (key, index) {
              if (
                typeof preferences.currentGeneralProperties[key] !== "undefined"
              ) {
                mapTabLabelPanel.params[key].value =
                  preferences.currentGeneralProperties[key];
                actions.push({
                  name: "changeMenu",
                  param: mapTabLabelPanel.params[key],
                });
              }
            });

            Object.keys(mapTabLocalDBSettings.params).forEach(function (key, index) {
              if (
                typeof preferences.currentGeneralProperties[key] !== "undefined"
              ) {
                mapTabLocalDBSettings.params[key].value =
                  preferences.currentGeneralProperties[key];
                actions.push({
                  name: "changeMenu",
                  param: mapTabLocalDBSettings.params[key],
                });
              }
            });

            Object.keys(mapTabRearrangementPanel.params).forEach(function (
              key,
              index
            ) {
              if (
                typeof preferences.currentGeneralProperties[key] !== "undefined"
              ) {
                mapTabRearrangementPanel.params[key].value =
                  preferences.currentGeneralProperties[key];
                actions.push({
                  name: "changeMenu",
                  param: mapTabRearrangementPanel.params[key],
                });
              }
            });

            var applyColorScheme = false;
            var defaultColorScheme =
              appUtilities.defaultGeneralProperties.mapColorScheme;
            var defaultColorSchemeStyle =
              appUtilities.defaultGeneralProperties.mapColorSchemeStyle;
            if (
              typeof preferences.currentGeneralProperties.mapColorScheme !==
              "undefined"
            ) {
              applyColorScheme = true;
              defaultColorScheme =
                preferences.currentGeneralProperties.mapColorScheme;
            }

            if (
              typeof preferences.currentGeneralProperties
                .mapColorSchemeStyle !== "undefined"
            ) {
              applyColorScheme = true;
              defaultColorSchemeStyle =
                preferences.currentGeneralProperties.mapColorSchemeStyle;
            }
            if (applyColorScheme) {
              appUtilities.applyMapColorScheme(
                defaultColorScheme,
                defaultColorSchemeStyle,
                colorSchemeInspectorView
              ); // default color scheme
            }
            ur.do("batch", actions);
          }
        }

        if (typeof preferences.elementsStyles !== "undefined") {
          preferences.elementsStyles.forEach(function (item, index) {
            var sbgnClass = item["element"];
            if (
              document.getElementById(
                "load-user-prefrences-object-" + sbgnClass + "-check"
              ).checked
            ) {
              var targetNodes = cy.elements('[class="' + sbgnClass + '"]');
              if (item.styles.length > 0) {
                var nameToValue = {};
                item.styles.forEach(function (style, index) {
                  nameToValue[style.name] = style.value;
                });

                //apply changes to exisiting elements only if user check the option and there are elements on canvas of this sbgn class type
                //else just set the styles as default values
                if (
                  targetNodes.length > 0 &&
                  document.getElementById("load-user-prefrences-apply-changes")
                    .checked
                ) {
                  if (item["type"] == "node") {
                    // apply node width and height change to existing elements
                    targetNodes.forEach(function (node) {
                      cy.trigger("nodeediting.resizestart", [null, node]);
                      chiseInstance.resizeNodes(
                        node,
                        nameToValue["width"],
                        nameToValue["height"],
                        false
                      );
                      cy.trigger("nodeediting.resizeend", [null, node]);
                    });

                    chiseInstance.changeData(
                      targetNodes,
                      "border-color",
                      nameToValue["border-color"]
                    );
                    chiseInstance.changeData(
                      targetNodes,
                      "border-width",
                      nameToValue["border-width"]
                    );
                    chiseInstance.changeData(
                      targetNodes,
                      "background-color",
                      nameToValue["background-color"]
                    );

                    //hande opacity
                    chiseInstance.changeData(
                      targetNodes,
                      "background-opacity",
                      nameToValue["background-opacity"]
                    );
                    chiseInstance.changeData(
                      targetNodes,
                      "background-image-opacity",
                      nameToValue["background-image-opacity"]
                    );

                    //handel font
                    var data = {};
                    data["font-size"] =
                      nameToValue["font-size"] != ""
                        ? nameToValue["font-size"]
                        : undefined;
                    data["font-family"] =
                      nameToValue["font-sifamilyze"] != ""
                        ? nameToValue["font-family"]
                        : undefined;
                    data["font-weight"] =
                      nameToValue["font-weight"] != ""
                        ? nameToValue["font-weight"]
                        : undefined;
                    data["font-style"] =
                      nameToValue["font-style"] != ""
                        ? nameToValue["font-style"]
                        : undefined;
                    data["color"] =
                      nameToValue["color"] != ""
                        ? nameToValue["color"]
                        : undefined;
                    chiseInstance.changeFontProperties(targetNodes, data);

                    targetNodes.forEach(function (node) {
                      node.data(
                        "background-image",
                        nameToValue["background-image"]
                      );
                      node.data(
                        "background-position-x",
                        nameToValue["background-position-x"]
                      );
                      node.data(
                        "background-position-y",
                        nameToValue["background-position-y"]
                      );
                      node.data(
                        "background-width",
                        nameToValue["background-width"]
                      );
                      node.data(
                        "background-height",
                        nameToValue["background-height"]
                      );
                      node.data(
                        "background-fit",
                        nameToValue["background-fit"]
                      );
                      node.data(
                        "background-image-opacity",
                        nameToValue["background-image-opacity"]
                      );
                    });

                    chiseInstance.setMultimerStatus(
                      targetNodes,
                      nameToValue["multimer"]
                    );
                    chiseInstance.setCloneMarkerStatus(
                      targetNodes,
                      nameToValue["clonemarker"]
                    );
                    chiseInstance.setActiveStatus(
                      targetNodes,
                      nameToValue["active"]
                    );
                  } else {
                    //if type is edge only apply width and line-color
                    chiseInstance.changeData(
                      targetNodes,
                      "width",
                      nameToValue["width"]
                    );
                    chiseInstance.changeData(
                      targetNodes,
                      "line-color",
                      nameToValue["line-color"]
                    );
                  }
                }
                //set the loaded styles as default values
                chiseInstance.elementUtilities.setDefaultProperties(
                  sbgnClass,
                  nameToValue
                );
              }

              if (item.infoBoxStyles && item.infoBoxStyles.length > 0) {
                //set info boxes styles
                var infoStyles = item.infoBoxStyles;

                infoStyles.forEach(function (infoStyle) {
                  var currentDefaults =
                    chiseInstance.elementUtilities.getDefaultProperties(
                      sbgnClass
                    )[infoStyle.clazz];
                  var infoboxStyle = $.extend(
                    {},
                    currentDefaults,
                    infoStyle.styles
                  );
                  chiseInstance.setDefaultProperty(
                    sbgnClass,
                    infoStyle.clazz,
                    infoboxStyle
                  );

                  //statesandinfos

                  if (
                    targetNodes.length > 0 &&
                    document.getElementById(
                      "load-user-prefrences-apply-changes"
                    ).checked
                  ) {
                    targetNodes.forEach(function (node) {
                      var infoboxesIndices = node.data("statesandinfos").length;
                      for (var i = 0; i < infoboxesIndices; i++) {
                        if (
                          node.data("statesandinfos")[i].clazz ==
                          infoStyle.clazz
                        ) {
                          appUtilities
                            .getActiveChiseInstance()
                            .updateInfoboxStyle(node, i, infoboxStyle);
                        }
                      }
                    });
                  }
                });
              }
            }
          });
        }

        $(self.el).modal("toggle");
      });

    $(document)
      .off("click", "#load-user-preferences-cancel")
      .on("click", "#load-user-preferences-cancel", function (evt) {
        $(self.el).modal("toggle");
      });
    return this;
  },
});

/*
  Simple Yes/No confirmation modal box. See PromptSaveView.
*/
var PromptConfirmationView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-confirmation-template").html());
  },
  render: function (afterFunction,param) {
    var self = this;
    self.template = _.template($("#prompt-confirmation-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-confirmation-accept")
      .on("click", "#prompt-confirmation-accept", function (evt) {
        $(self.el).modal("toggle");
        afterFunction(param);
      });

    $(document)
      .off("click", "#prompt-confirmation-cancel")
      .on("click", "#prompt-confirmation-cancel", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptMapTypeView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-mapType-template").html());
  },
  render: function (message, suggestion, afterFunction) {
    var self = this;
    self.template = _.template($("#prompt-mapType-template").html());

    var param = {};
    param.message = message;
    param.suggestion = suggestion;
    self.template = self.template(param);

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-mapType-accept")
      .on("click", "#prompt-mapType-accept", function (evt) {
        //afterFunction();
        $(self.el).modal("toggle");
      });

    $(document)
      .off("click", "#prompt-mapType-cancel")
      .on("click", "#prompt-mapType-cancel", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptSIFTopologyGroupingWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-sifTopologyGrouping-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-sifTopologyGrouping-template").html());
    $(self.el).html(self.template());
    $(self.el).modal("show");
    $(document)
      .off("click", "#prompt-sifTopologyGrouping-confirm")
      .on("click", "#prompt-sifTopologyGrouping-confirm", function (evt) {
        $(self.el).modal("toggle");
      });
    return this;
  },
});

var InternalServerError = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-internal-server-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-internal-server-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-internal-server-confirm")
      .on("click", "#prompt-internal-server-confirm", function (evt) {
        $(self.el).modal("toggle");
        if (PCdialog == "Neighborhood")
          appUtilities.neighborhoodQueryView.render();
        else if (PCdialog == "PathsBetween")
          appUtilities.pathsBetweenQueryView.render();
        else if (PCdialog == "PathsFromTo")
          appUtilities.pathsFromToQueryView.render();
        else if (PCdialog == "CommonStream")
          appUtilities.commonStreamQueryView.render();
      });

    return this;
  },
});
var PromptInvalidQueryView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidQuery-template").html());
  },
  render: function (title,message) {
    var self = this;
    self.template = _.template($("#prompt-invalidQuery-template").html());
    console.log(title, message);

    var param = {};
    param.title = title || "Invalid Query";
    param.message = message || "The query you have entered is invalid. Please check the query parameters and try again.";
    self.template = self.template(param);


    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidQuery-confirm")
      .on("click", "#prompt-invalidQuery-confirm", function (evt) {
        $(self.el).modal("toggle");
        if (PCdialog == "Neighborhood")
          appUtilities.neighborhoodQueryView.render();
        else if (PCdialog == "PathsBetween")
          appUtilities.pathsBetweenQueryView.render();
        else if (PCdialog == "PathsBetween in localDB")
          appUtilities.pathsBetweenQueryViewLocalDB.render();
        else if (PCdialog == "PathsFromTo")
          appUtilities.pathsFromToQueryView.render();
        else if (PCdialog == "CommonStream")
          appUtilities.commonStreamQueryView.render();
        else if (PCdialog == "PathsBetween in localDB") {
          appUtilities.pathsFromToQueryViewLocalDb.render();
        } else if (PCdialog == "CommonStream in localDB") {
          appUtilities.commonStreamQueryViewLocalDB.render();
        } else if (PCdialog == "Neighborhood in localDB") {
          appUtilities.NeighborhoodQueryViewLocalDB.render();
        }
      });

    return this;
  },
});
// var PromptRequestTimedOutView = Backbone.View.extend({
//   initialize: function () {
//     var self = this;
//     self.template = _.template($("#prompt-requestTimedOut-template").html());
//   },
//   render: function () {
//     var self = this;
//     self.template = _.template($("#prompt-requestTimedOut-template").html());

//     $(self.el).html(self.template);
//     $(self.el).modal("show");

//     $(document)
//       .off("click", "#prompt-requestTimedOut-confirm")
//       .on("click", "#prompt-requestTimedOut-confirm", function (evt) {
//         $(self.el).modal("toggle");
//         if (PCdialog == "Neighborhood")
//           appUtilities.neighborhoodQueryView.render();
//         else if (PCdialog == "PathsBetween")
//           appUtilities.pathsBetweenQueryView.render();
//         else if (PCdialog == "PathsFromTo")
//           appUtilities.pathsFromToQueryView.render();
//         else if (PCdialog == "CommonStream")
//           appUtilities.commonStreamQueryView.render();
//       });

//     return this;
//   },
// });

var PromptRequestTimedOutView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-requestTimedOut-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-requestTimedOut-template").html());
    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-requestTimedOut-confirm")
      .on("click", "#prompt-requestTimedOut-confirm", function (evt) {
        $(self.el).modal("toggle");
      });
    return this;
  },
});

var PromptEmptyQueryResultView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-emptyQueryResult-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-emptyQueryResult-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");
    $(document)
      .off("click", "#prompt-emptyQueryResult-confirm")
      .on("click", "#prompt-emptyQueryResult-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var DuplicateGeneGiven = Backbone.View.extend({
  initialize: function (options) {
    var self = this;
    self.template = _.template($("#prompt-duplicateGeneGiven-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-duplicateGeneGiven-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");
    $(document)
      .off("click", "#prompt-duplicateGeneGiven-confirm")
      .on("click", "#prompt-duplicateGeneGiven-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var GeneNotExist = Backbone.View.extend({
  initialize: function (options) {
    var self = this;
    self.template = _.template($("#prompt-geneNotExist-template").html());
    this.gene = options.gene;
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-geneNotExist-template").html());

    $(self.el).html(self.template({ gene: this.gene }));
    $(self.el).modal("show");
    $(document)
      .off("click", "#prompt-geneNotExist-confirm")
      .on("click", "#prompt-geneNotExist-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptInvalidLengthLimitView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidLengthLimit-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidLengthLimit-template").html());

    $(self.el).html(self.template);
    if (PCdialog == "Neighborhood")
      document.getElementById("length-limit-constant").innerHTML =
        "Length limit can be at most 2.";
    else
      document.getElementById("length-limit-constant").innerHTML =
        "Length limit can be at most 3.";
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidLengthLimit-confirm")
      .on("click", "#prompt-invalidLengthLimit-confirm", function (evt) {
        $(self.el).modal("toggle");
        if (PCdialog == "Neighborhood")
          appUtilities.neighborhoodQueryView.render();
        else if (PCdialog == "PathsBetween")
          appUtilities.pathsBetweenQueryView.render();
        else if (PCdialog == "PathsFromTo")
          appUtilities.pathsFromToQueryView.render();
        else if (PCdialog == "CommonStream")
          appUtilities.commonStreamQueryView.render();
        else if (PCdialog == "PathsFromTo in Local DB")
          appUtilities.PathsFromToQueryViewLocalDB.render();
      });
    $(document)
      .off("click", "#prompt-invalidLengthLimit-confirm")
      .on("click", "#prompt-invalidLengthLimit-confirm", function (evt) {
        $(self.el).modal("toggle");
        if (PCdialog == "Neighborhood")
          appUtilities.neighborhoodQueryView.render();
        else if (PCdialog == "PathsBetween")
          appUtilities.pathsBetweenQueryView.render();
        else if (PCdialog == "PathsFromTo")
          appUtilities.pathsFromToQueryView.render();
        else if (PCdialog == "CommonStream")
          appUtilities.commonStreamQueryView.render();
      });

    return this;
  },
});

var PromptInvalidURIView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidURI-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidURI-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidURI-confirm")
      .on("click", "#prompt-invalidURI-confirm", function (evt) {
        $(self.el).modal("toggle");
        appUtilities.pathsByURIQueryView.render();
      });

    return this;
  },
});

var PromptInvalidWPIDView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidWPID-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidWPID-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidWPID-confirm")
      .on("click", "#prompt-invalidWPID-confirm", function (evt) {
        $(self.el).modal("toggle");
        appUtilities.mapByWPIDQueryView.render();
      });

    return this;
  },
});

var PromptInvalidReactomeIDView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidReactomeID-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidReactomeID-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidReactomeID-confirm")
      .on("click", "#prompt-invalidReactomeID-confirm", function (evt) {
        $(self.el).modal("toggle");
        appUtilities.mapByReactomeIDQueryView.render();
      });

    return this;
  },
});

var PromptInvalidURIWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidURI-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidURI-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidURI-confirm")
      .on("click", "#prompt-invalidURI-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptInvalidWPIDWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidWPID-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidWPID-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidWPID-confirm")
      .on("click", "#prompt-invalidWPID-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptInvalidReactomeIDWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidReactomeID-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidReactomeID-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidReactomeID-confirm")
      .on("click", "#prompt-invalidReactomeID-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptInvalidFileView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidFile-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidFile-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidFile-confirm")
      .on("click", "#prompt-invalidFile-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});
var PromptInvalidTypeWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-errorInvalidType-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-errorInvalidType-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-errorInvalidType-confirm")
      .on("click", "#prompt-errorInvalidType-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});


var PromptActiveTabPushError = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#active-tab-push-error-template").html());
  },
  render: function (message) {
    var self = this;
    self.template = _.template($("#active-tab-push-error-template").html());

    var param = {};
    param.message = message;
    self.template = self.template(param);

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#active-tab-push-error-confirm")
      .on("click", "#active-tab-push-error-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var SifMapWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#sifMapWarning-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#sifMapWarning-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#sifMapWarning-confirm")
      .on("click", "#sifMapWarning-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromtErrorPD2AF = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-errorPD2AF-template").html());
  },
  render: function (message) {
    var self = this;
    self.template = _.template($("#prompt-errorPD2AF-template").html());

    var param = {};
    param.message = message;
    self.template = self.template(param);

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-errorPD2AF-confirm")
      .on("click", "#prompt-errorPD2AF-confirm", function (evt) {
        $(self.el).modal("toggle");
      });
    return this;
  },
});
var PromptFileConversionErrorView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template(
      $("#prompt-fileConversionError-template").html()
    );
  },
  render: function () {
    var self = this;
    self.template = _.template(
      $("#prompt-fileConversionError-template").html()
    );

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-fileConversionError-confirm")
      .on("click", "#prompt-fileConversionError-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var ExportErrorView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#export-Error-template").html());
  },
  render: function () {
    var self = this;
    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#export-Error-confirm")
      .on("click", "#export-Error-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptSbmlConversionErrorView = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template(
      $("#prompt-sbmlConversionError-template").html()
    );
  },
  render: function (data, errorMessage) {
    var self = this;
    self.template = _.template(
      $("#prompt-sbmlConversionError-template").html()
    );

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-sbml-confirm")
      .on("click", "#prompt-sbml-confirm", function (evt) {
        var userAgreed = document.getElementById("sbml-coversion-user-agree")
          .checked
          ? true
          : false;

        if (userAgreed) {
          setTimeout(function () {
            $.ajax({
              type: "post",
              url: "/utilities/sendEmail",
              headers: {
                "Content-Type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
              },
              data: {
                fileContent: data,
                message: "Error message: " + errorMessage,
              },
              success: function (data) {},
              error: function (xhr, options, err) {
                console.log(err);
              },
            });
          }, 0);
        } else {
          setTimeout(function () {
            $.ajax({
              type: "post",
              url: "/utilities/sendEmail",
              headers: {
                "Content-Type":
                  "application/x-www-form-urlencoded; charset=UTF-8",
              },
              data: {
                fileContent: "no-data",
                message:
                  "The user didn't consent to sharing their file." +
                  "\nError message: " +
                  errorMessage,
              },
              success: function (data) {},
              error: function (xhr, options, err) {
                console.log(err);
              },
            });
          }, 0);
        }

        $(self.el).modal("toggle");
      });

    return this;
  },
});
var PromptInvalidURLWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidURL-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidURL-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidURL-confirm")
      .on("click", "#prompt-invalidURL-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptInvalidImageWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidImage-template").html());
  },
  render: function (msg) {
    var self = this;
    var tmp = $("#prompt-invalidImage-template").html();
    var spanText = '<span class="add-on layout-text">';
    var s = tmp.indexOf(spanText);
    var e = tmp.indexOf("</span>");
    tmp = tmp.substring(0, s + spanText.length) + msg + tmp.substring(e);
    self.template = _.template(tmp);

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidImage-confirm")
      .on("click", "#prompt-invalidImage-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptInvalidEdgeWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-invalidEdge-template").html());
  },
  render: function (message) {
    var self = this;
    self.template = _.template($("#prompt-invalidEdge-template").html());

    $(self.el).html(self.template({
      message: message || "Invalid edge type! Refer to Legend menu and specifications for help."
    }));
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-invalidEdge-confirm")
      .on("click", "#prompt-invalidEdge-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var PromptReversedEdgeWarning = Backbone.View.extend({
  initialize: function () {
    var self = this;
    self.template = _.template($("#prompt-reversedEdge-template").html());
  },
  render: function () {
    var self = this;
    self.template = _.template($("#prompt-reversedEdge-template").html());

    $(self.el).html(self.template);
    $(self.el).modal("show");

    $(document)
      .off("click", "#prompt-reversedEdge-confirm")
      .on("click", "#prompt-reversedEdge-confirm", function (evt) {
        $(self.el).modal("toggle");
      });

    return this;
  },
});

var ReactionTemplateView = Backbone.View.extend({
  getUnspecifiedEpnTypeOptions: function (defaultValue) {
    const options = [
      { label: "Macromolecule", value: "macromolecule" },
      { label: "Simple Chemical", value: "simple chemical" },
      { label: "Unspecified Entity", value: "unspecified entity" },
      { label: "Nucleic Acid Feature", value: "nucleic acid feature" },
      { label: "Complex", value: "complex" },
    ];

    return options.sort(function (first, second) {
      if (first.value === defaultValue) {
        return -1;
      } else if (second.value === defaultValue) {
        return 1;
      }

      return 0;
    });
  },
  updatePreview: function () {
    let self = this;
    const brickType = $("#brick-type-select").val();

    if (previewTimeout) {
      clearTimeout(previewTimeout);
    }
    var previewTimeout = setTimeout(function () {
      self.cy.remove(self.cy.elements());

      if (brickType === "metabolic-reaction") {
        const params = self.getMetabolicReactionParameters();
        self.chiseInstance.createMetabolicReaction(
          params.inputData,
          params.outputData,
          params.reversible,
          params.regulator,
          params.regulatorMultimer,
          params.orientation
        );
      } else if (brickType === "conversion") {
        const params = self.getConversionParameters();
        self.chiseInstance.createConversion(
          params.macromolecule,
          params.regulator,
          params.regulatorMultimer,
          params.orientation,
          params.inputInfoboxLabels,
          params.outputInfoboxLabels
        );
      } else if (brickType === "multimerization") {
        const params = self.getMultimerizationParameters();
        self.chiseInstance.createMultimerization(
          params.macromolecule,
          params.regulator,
          params.regulatorMultimer,
          params.orientation
        );
      } else if (brickType === "association") {
        const params = self.getAssociationParameters();
        self.createComplexProteinFormation(params, self.chiseInstance);
      } else if (brickType === "dissociation") {
        const params = self.getDissociationParameters();
        self.createComplexProteinFormation(params, self.chiseInstance);
      } else if (brickType === "degradation") {
        const params = self.getDegradationParameters();
        self.createDegradation(params, self.chiseInstance);
      } else if (brickType === "transcription") {
        const params = self.getTranscriptionParameters();
        self.chiseInstance.createTranscription(
          params.label,
          params.orientation
        );
      } else if (brickType === "translation") {
        const params = self.getTranslationParameters();
        self.chiseInstance.createTranslation(
          params.regulatorLabel,
          params.outputLabel,
          params.orientation
        );
      } else {
        console.error(
          "SBGN Bricks Modal - updatePreview() - brick type not found"
        );
      }
      const padding = 5;
      self.cy.fit(self.cy.elements(), padding);
    }, 500);
  },
  createDropdownElement: function (
    listOfOptionNames,
    listOfCSSClasses,
    listOfValues
  ) {
    const selectElement = document.createElement("select");
    listOfOptionNames.forEach(function (name, index) {
      const optionElement = document.createElement("option");
      optionElement.innerHTML = name;
      optionElement.value = listOfValues ? listOfValues[index] : name;
      if (index === 0) {
        optionElement.selected = true;
      }

      selectElement.appendChild(optionElement);
    });
    selectElement.classList = listOfCSSClasses.join(" ");
    return selectElement;
  },
  createInputFieldElement: function (listOfCSSClasses) {
    const inputFieldElement = document.createElement("input");
    inputFieldElement.type = "text";
    inputFieldElement.classList = listOfCSSClasses.join(" ");
    inputFieldElement.value = "";

    return inputFieldElement;
  },
  createImageElement: function (src, listOfCSSClasses) {
    const imgElement = document.createElement("img");
    imgElement.src = src;
    imgElement.classList = listOfCSSClasses.join(" ");

    return imgElement;
  },
  createRowElement: function (listOfDropdownOptions, listOfDropdownValues) {
    const tableRowElement = document.createElement("tr");
    const inputFieldTableDataElement = document.createElement("td");
    const dropdownTableDataElement = document.createElement("td");
    const imgTableDataElement = document.createElement("td");

    const dropdownCSSClasses = [
      "template-reaction-molecule-type",
      "dropdown-sbgn-bricks-molecule-type",
      "layout-text",
    ];
    const dropdownElement = this.createDropdownElement(
      listOfDropdownOptions,
      dropdownCSSClasses,
      listOfDropdownValues
    );

    const inputFieldCSSClasses = [
      "template-reaction-textbox",
      "sbgn-input-medium",
      " layout-text",
    ];
    const inputFieldElement =
      this.createInputFieldElement(inputFieldCSSClasses);

    const imgCSSClasses = ["icon-small", "template-reaction-delete-button"];
    const deleteImgSource = "app/img/toolbar/delete-simple.svg";
    const imgElement = this.createImageElement(deleteImgSource, imgCSSClasses);

    inputFieldTableDataElement.appendChild(inputFieldElement);
    dropdownTableDataElement.appendChild(dropdownElement);
    imgTableDataElement.appendChild(imgElement);

    tableRowElement.appendChild(inputFieldTableDataElement);
    tableRowElement.appendChild(dropdownTableDataElement);
    tableRowElement.appendChild(imgTableDataElement);

    return tableRowElement;
  },
  createUnspecifiedEpnRowElement: function (defaultValue) {
    const options = this.getUnspecifiedEpnTypeOptions(defaultValue);
    const optionLabels = options.map(function (option) {
      return option.label;
    });
    const optionValues = options.map(function (option) {
      return option.value;
    });

    return this.createRowElement(optionLabels, optionValues);
  },
  setNodeClass: function (node, nodeClass, chiseInstance) {
    if (!node || node.empty() || node.data("class") === nodeClass) {
      return;
    }

    node.data("class", nodeClass);
    node.removeData("bbox");
    chiseInstance.elementUtilities.extendNodeDataWithClassDefaults(
      node.data(),
      nodeClass
    );
    node.updateStyle();
  },
  updateCreatedUnspecifiedEpnTypes: function (
    moleculeData,
    complexLabel,
    reverse,
    chiseInstance,
    createdNodes,
    createdEdges
  ) {
    const self = this;
    const cy = chiseInstance.getCy();
    const nodes = createdNodes || cy.nodes(":selected");
    const edges = createdEdges || cy.edges(":selected");
    const process = nodes.filter("node[class='process']")[0];
    let complex = nodes.filter(function (node) {
      return (
        node.data("class") === "complex" && node.data("label") === complexLabel
      );
    })[0];
    if (!complex || complex.empty()) {
      complex = nodes.filter("node[class='complex']")[0];
    }

    const freeNodes = nodes.filter(function (node) {
      if (
        !process ||
        node.parent().nonempty() ||
        node.data("class") !== "macromolecule"
      ) {
        return false;
      }

      return node
        .connectedEdges()
        .intersection(edges)
        .filter(function (edge) {
          return reverse
            ? edge.data("source") === process.id() &&
                edge.data("target") === node.id()
            : edge.data("source") === node.id() &&
                edge.data("target") === process.id();
        })
        .nonempty();
    });
    const complexChildren =
      complex && complex.nonempty()
        ? complex.children().filter("node[class='macromolecule']")
        : cy.collection();

    moleculeData.forEach(function (molecule, index) {
      self.setNodeClass(freeNodes[index], molecule.type, chiseInstance);

      if (complexChildren[index]) {
        self.setNodeClass(
          complexChildren[index],
          molecule.type,
          chiseInstance
        );
      }
    });

    cy.style().update();
  },
  updateCreatedDegradationInputType: function (
    molecule,
    chiseInstance,
    createdNodes
  ) {
    const cy = chiseInstance.getCy();
    const nodes = createdNodes || cy.nodes(":selected");
    const inputNode = nodes.filter(function (node) {
      return (
        node.data("label") === molecule.name &&
        node.data("class") === "macromolecule"
      );
    })[0];

    this.setNodeClass(inputNode, molecule.type, chiseInstance);
    cy.style().update();
  },
  createComplexProteinFormation: function (params, chiseInstance) {
    const cy = chiseInstance.getCy();
    const nodeIds = {};
    const edgeIds = {};
    cy.nodes().forEach(function (node) {
      nodeIds[node.id()] = true;
    });
    cy.edges().forEach(function (edge) {
      edgeIds[edge.id()] = true;
    });
    const labels = params.inputData.map(function (molecule) {
      return molecule.name;
    });

    chiseInstance.createComplexProteinFormation(
      labels,
      params.complexLabel,
      params.regulator,
      params.orientation,
      params.reverse
    );
    const createdNodes = cy.nodes().filter(function (node) {
      return !nodeIds[node.id()];
    });
    const createdEdges = cy.edges().filter(function (edge) {
      return !edgeIds[edge.id()];
    });
    this.updateCreatedUnspecifiedEpnTypes(
      params.inputData,
      params.complexLabel,
      params.reverse,
      chiseInstance,
      createdNodes,
      createdEdges
    );
  },
  createDegradation: function (params, chiseInstance) {
    const cy = chiseInstance.getCy();
    const nodeIds = {};
    cy.nodes().forEach(function (node) {
      nodeIds[node.id()] = true;
    });
    chiseInstance.createDegradation(
      {
        name: params.macromolecule.name,
      },
      params.orientation
    );
    const createdNodes = cy.nodes().filter(function (node) {
      return !nodeIds[node.id()];
    });
    this.updateCreatedDegradationInputType(
      params.macromolecule,
      chiseInstance,
      createdNodes
    );
  },
  addInputFieldForMetabolicReaction: function () {
    const inputOptions = ["Simple Chemical"];
    const tableRowElement = this.createRowElement(inputOptions);

    const lastTableRowElement = $("#metabolic-reaction-input-table tr").last();
    $(tableRowElement).insertBefore(lastTableRowElement);
  },
  addOutputFieldForMetabolicReaction: function () {
    const outputOptions = ["Simple Chemical"];
    const tableRowElement = this.createRowElement(outputOptions);

    const lastTableRowElement = $("#metabolic-reaction-output-table tr").last();
    $(tableRowElement).insertBefore(lastTableRowElement);
  },
  addModificationForConversion: function () {
    const tableRowElement = document.createElement("tr");
    const tableDataElement = document.createElement("td");
    const dropdownCSSClasses = [
      "sbgn-output-medium",
      "layout-text",
      "conversion-type-dropdown",
    ];
    const modificationTypes = [
      "Phosphorylation",
      "Ubiquitination",
      "Hydroxilation",
      "Acetylation",
      "Glycosylation",
      "Myristoylation",
      "Palmitoylation",
      "Prenylation",
      "Sulfation",
      "Methylation",
      "Protonation",
      "Activation",
    ];
    const dropdownOptions = [];
    modificationTypes.forEach(function (type) {
      dropdownOptions.push(type);
      dropdownOptions.push("De" + type.toLowerCase());
    });

    const modificationSymbols = [
      "P",
      "Ub",
      "OH",
      "Ac",
      "G",
      "My",
      "Pa",
      "Pr",
      "S",
      "Me",
      "H",
    ];
    const dropdownValues = [];
    modificationSymbols.forEach(function (symbol) {
      dropdownValues.push(symbol + "-out");
      dropdownValues.push(symbol + "-in");
    });
    dropdownValues.push("activation");
    dropdownValues.push("deactivation");

    const dropdownElement = this.createDropdownElement(
      dropdownOptions,
      dropdownCSSClasses,
      dropdownValues
    );

    const labelElement = document.createElement("label");
    labelElement.classList = "layout-text conversion-residue-input-label";
    labelElement.innerHTML = "Residue:";

    const inputFieldCSSClasses = [
      "conversion-modification-residue-name",
      "sbgn-input-medium",
      " layout-text",
      "small-right-margin",
    ];
    const inputFieldElement =
      this.createInputFieldElement(inputFieldCSSClasses);

    const imgCSSClasses = ["icon-small", "template-reaction-delete-button"];
    const deleteImgSource = "app/img/toolbar/delete-simple.svg";
    const imgElement = this.createImageElement(deleteImgSource, imgCSSClasses);

    tableDataElement.appendChild(dropdownElement);
    tableDataElement.appendChild(labelElement);
    tableDataElement.appendChild(inputFieldElement);
    tableDataElement.appendChild(imgElement);

    tableRowElement.appendChild(tableDataElement);

    const lastTableRowElement = $("#conversion-modification-table tr:last");
    $(tableRowElement).insertBefore(lastTableRowElement);
  },
  addAssociationInput: function () {
    const tableRowElement = this.createUnspecifiedEpnRowElement(
      "macromolecule"
    );

    const lastTableRowElement = $("#association-input-table tr:last");
    $(tableRowElement).insertBefore(lastTableRowElement);
  },
  addDissociationOutput: function () {
    const tableRowElement = this.createUnspecifiedEpnRowElement(
      "macromolecule"
    );

    const lastTableRowElement = $("#dissociation-output-table tr:last");
    $(tableRowElement).insertBefore(lastTableRowElement);
  },
  changeTemplateHTMLContent: function (brickType) {
    $("#reaction-template-left-td").html(
      this.brickMetadata[brickType]["input-side-html"]
    );
    $("#reaction-template-right-td").html(
      this.brickMetadata[brickType]["output-side-html"]
    );
    $("#sbgn-bricks-help-link").attr(
      "href",
      this.brickMetadata[brickType]["help-link"]
    );
    $("#reaction-top-input-row").html(
      this.brickMetadata[brickType]["top-input-row"]
    );

    ["conversion", "multimerization"].forEach(function (type) {
      const bottomRowId = "#" + type + "-bottom-row";
      if (brickType === type) {
        $(bottomRowId).removeClass("hide");
      } else {
        $(bottomRowId).addClass("hide");
      }
    });
  },
  getMetabolicReactionParameters: function () {
    const inputNames = $(
      "#metabolic-reaction-input-table  :input.template-reaction-textbox"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const inputTypes = $(
      "#metabolic-reaction-input-table  :input.template-reaction-molecule-type :selected"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const outputNames = $(
      "#metabolic-reaction-output-table  :input.template-reaction-textbox"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const outputTypes = $(
      "#metabolic-reaction-output-table  :input.template-reaction-molecule-type :selected"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const inputData = [];
    inputNames.forEach(function (name, index) {
      inputData.push({
        name: name,
        type: inputTypes[index],
      });
    });

    const outputData = [];
    outputNames.forEach(function (name, index) {
      outputData.push({
        name: name,
        type: outputTypes[index],
      });
    });

    const reversible = $("#metabolic-reaction-reversible-checkbox").prop(
      "checked"
    );

    const hasRegulator = $("#metabolic-reaction-regulator-checkbox").prop(
      "checked"
    );

    const regulator = hasRegulator
      ? {
          name: $("#metabolic-reaction-regulator-name").val(),
          type: $("#metabolic-reaction-regulator-type").val(),
        }
      : {};

    const multimerCardinality = this.getMultimerCardinalityValue(
      $("#metabolic-reaction-multimer-cardinality").val()
    );

    const multimer = {
      enabled:
        !$("#metabolic-reaction-multimer-checkbox").prop("disabled") &&
        $("#metabolic-reaction-multimer-checkbox").prop("checked"),
      cardinality: multimerCardinality,
    };

    const orientation = $("#metabolic-reaction-orientation-select").val();

    return {
      inputData: inputData,
      outputData: outputData,
      reversible: reversible,
      regulator: regulator,
      regulatorMultimer: multimer,
      orientation: orientation,
    };
  },
  getMultimerCardinalityValue: function (value) {
    const numberEquivalent = Number(value);
    if (
      isNaN(numberEquivalent) ||
      Number(value) < 2 ||
      !Number.isInteger(numberEquivalent)
    ) {
      return "";
    } else {
      return numberEquivalent.toString();
    }
  },
  getConversionParameters: function () {
    const macromoleculeName = $("#conversion-input-name").val(); // input and output have same name
    const macromoleculeMultimer = $(
      "#conversion-macromolecule-multimer-checkbox"
    ).prop("checked");
    const macromoleculeCardinality = this.getMultimerCardinalityValue(
      $("#conversion-macromolecule-multimer-cardinality").val()
    );

    const macromolecule = {
      name: macromoleculeName,
      multimer: {
        enabled: macromoleculeMultimer,
        cardinality: macromoleculeCardinality,
      },
    };

    const conversionTypes = $(
      "#reaction-top-input-row select.conversion-type-dropdown"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const residueNames = $(
      "#reaction-top-input-row :input.conversion-modification-residue-name"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const hasRegulator = $("#conversion-regulator-checkbox").prop("checked");

    const regulator = hasRegulator
      ? {
          name: $("#conversion-regulator-name").val(),
          type: $("#conversion-regulator-type").val(),
        }
      : {};

    const multimerCardinality = this.getMultimerCardinalityValue(
      $("#conversion-multimer-cardinality").val()
    );

    const multimer = {
      enabled:
        !$("#conversion-multimer-checkbox").prop("disabled") &&
        $("#conversion-multimer-checkbox").prop("checked"),
      cardinality: multimerCardinality,
    };

    const orientation = $("#metabolic-reaction-orientation-select").val();

    const inputInfoboxLabels = [];
    const outputInfoboxLabels = [];

    conversionTypes.forEach(function (type, index) {
      let inputInfoboxLabel = "";
      let outputInfoboxLabel = "";
      const infoboxData = type.split("-");
      if (infoboxData.length < 2) {
        if (infoboxData[0] === "activation") {
          inputInfoboxLabel = "inactive";
          outputInfoboxLabel = "active";
        } else {
          inputInfoboxLabel = "active";
          outputInfoboxLabel = "inactive";
        }
      } else {
        const infoboxSymbolOnInputSide = infoboxData[1] === "in";
        const inputSymbol = infoboxSymbolOnInputSide ? infoboxData[0] : "";
        const outputSymbol = infoboxSymbolOnInputSide ? "" : infoboxData[0];

        const residueEnabled = !$("#conversion-residue-name").prop("disabled");
        const residue = residueNames[index];
        const residueName =
          residueEnabled && residue === "" ? "" : "@" + residue;

        inputInfoboxLabel = inputSymbol + residueName;
        outputInfoboxLabel = outputSymbol + residueName;
      }

      inputInfoboxLabels.push(inputInfoboxLabel);
      outputInfoboxLabels.push(outputInfoboxLabel);
    });

    return {
      macromolecule: macromolecule,
      regulator: regulator,
      regulatorMultimer: multimer,
      orientation: orientation,
      inputInfoboxLabels: inputInfoboxLabels,
      outputInfoboxLabels: outputInfoboxLabels,
    };
  },
  getMultimerizationParameters: function () {
    const macromoleculeName = $("#multimerization-input-name").val(); // input and output have same name
    const macromoleculeCardinality = this.getMultimerCardinalityValue(
      $("#multimerization-macromolecule-multimer-cardinality").val()
    );

    const macromolecule = {
      name: macromoleculeName,
      cardinality: macromoleculeCardinality,
    };

    const hasRegulator = $("#multimerization-regulator-checkbox").prop(
      "checked"
    );

    const regulator = hasRegulator
      ? {
          name: $("#multimerization-regulator-name").val(),
          type: $("#multimerization-regulator-type").val(),
          edgeType: $("#multimerization-regulator-edge-type").val(),
        }
      : {};

    const multimerCardinality = this.getMultimerCardinalityValue(
      $("#multimerization-multimer-cardinality").val()
    );

    const regulatorMultimer = {
      enabled:
        !$("#multimerization-multimer-checkbox").prop("disabled") &&
        $("#multimerization-multimer-checkbox").prop("checked"),
      cardinality: multimerCardinality,
    };

    const orientation = $("#metabolic-reaction-orientation-select").val();

    return {
      macromolecule: macromolecule,
      regulator: regulator,
      regulatorMultimer: regulatorMultimer,
      orientation: orientation,
    };
  },
  getAssociationParameters: function () {
    const inputLabels = $(
      "#sbgn-brick-middle-row #association-input-table :input.template-reaction-textbox"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const inputTypes = $(
      "#sbgn-brick-middle-row #association-input-table :input.template-reaction-molecule-type :selected"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const inputData = [];
    inputLabels.forEach(function (label, index) {
      inputData.push({
        name: label,
        type: inputTypes[index],
      });
    });

    const complexLabel = $("#association-complex-name").val();

    const hasRegulator = $("#association-regulator-checkbox").prop("checked");

    const multimerCardinality = this.getMultimerCardinalityValue(
      $("#association-multimer-cardinality").val()
    );

    const regulator = hasRegulator
      ? {
          name: $("#association-regulator-name").val(),
          type: $("#association-regulator-type").val(),
          edgeType: $("#association-regulator-edge-type").val(),
          multimer: {
            enabled:
              !$("#association-multimer-checkbox").prop("disabled") &&
              $("#association-multimer-checkbox").prop("checked"),
            cardinality: multimerCardinality,
          },
        }
      : {};

    const orientation = $("#metabolic-reaction-orientation-select").val();

    return {
      inputData: inputData,
      complexLabel: complexLabel,
      regulator: regulator,
      orientation: orientation,
      reverse: false,
    };
  },
  getDissociationParameters: function () {
    const inputLabels = $(
      "#sbgn-brick-middle-row #dissociation-output-table :input.template-reaction-textbox"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const inputTypes = $(
      "#sbgn-brick-middle-row #dissociation-output-table :input.template-reaction-molecule-type :selected"
    )
      .map(function () {
        return $(this).val();
      })
      .toArray();

    const inputData = [];
    inputLabels.forEach(function (label, index) {
      inputData.push({
        name: label,
        type: inputTypes[index],
      });
    });

    const complexLabel = $("#dissociation-complex-name").val();

    const hasRegulator = $("#dissociation-regulator-checkbox").prop("checked");

    const multimerCardinality = this.getMultimerCardinalityValue(
      $("#dissociation-multimer-cardinality").val()
    );

    const regulator = hasRegulator
      ? {
          name: $("#dissociation-regulator-name").val(),
          type: $("#dissociation-regulator-type").val(),
          edgeType: $("#dissociation-regulator-edge-type").val(),
          multimer: {
            enabled:
              !$("#dissociation-multimer-checkbox").prop("disabled") &&
              $("#dissociation-multimer-checkbox").prop("checked"),
            cardinality: multimerCardinality,
          },
        }
      : {};

    const orientation = $("#metabolic-reaction-orientation-select").val();

    return {
      inputData: inputData,
      complexLabel: complexLabel,
      regulator: regulator,
      orientation: orientation,
      reverse: true,
    };
  },
  getDegradationParameters: function () {
    const macromolecule = {
      name: $("#degradation-input-name").val(),
      type: $("#degradation-input-type").val(),
    };

    const orientation = $("#metabolic-reaction-orientation-select").val();

    return {
      macromolecule: macromolecule,
      orientation: orientation,
    };
  },
  getTranscriptionParameters: function () {
    const label = $("#transcription-regulator-name").val();
    const orientation = $("#metabolic-reaction-orientation-select").val();

    return {
      label: label,
      orientation: orientation,
    };
  },
  getTranslationParameters: function () {
    const regulatorLabel = $("#translation-regulator-name").val();
    const outputLabel = $("#translation-output-name").val();
    const orientation = $("#metabolic-reaction-orientation-select").val();

    return {
      regulatorLabel: regulatorLabel,
      outputLabel: outputLabel,
      orientation: orientation,
    };
  },
  enableImageButtons: function (jQueryElements) {
    jQueryElements
      .removeClass("image-button-disabled-appearance")
      .addClass("image-button-enabled-appearance");
  },
  disableImageButtons: function (jQueryElements) {
    jQueryElements
      .removeClass("image-button-enabled-appearance")
      .addClass("image-button-disabled-appearance");
  },
  setMultimerCheckboxEnabled: function (brickType, enabled) {
    const multimerLabelId = "#" + brickType + "-multimer-label";
    const multimerCheckboxId = "#" + brickType + "-multimer-checkbox";

    if (enabled) {
      $(multimerLabelId)
        .removeClass("checkbox-label-disabled")
        .addClass("checkbox-label-enabled");
      $(multimerCheckboxId).prop("disabled", false);
    } else {
      $(multimerLabelId)
        .removeClass("checkbox-label-enabled")
        .addClass("checkbox-label-disabled");
      $(multimerCheckboxId).prop("disabled", true);
    }
  },
  isMultimerEnabledType: function (type) {
    const multimerEnabledTypes = [
      "macromolecule",
      "complex",
      "simple chemical",
      "nucleic acid feature",
    ];
    return multimerEnabledTypes.indexOf(type) > -1;
  },
  setResidueFieldEnabled: function (residueFieldElement, enabled) {
    residueFieldElement.prop("disabled", !enabled);
  },
  setInputElementStatus: function (elementId, status) {
    const disabledClass = "text-input-disabled";
    const enabledClass = "text-input-enabled";

    $(elementId).attr("disabled", !status);

    if (status) {
      $(elementId).removeClass(disabledClass).addClass(enabledClass);
    } else {
      $(elementId).removeClass(enabledClass).addClass(disabledClass);
    }
  },
  setEventsToSyncInputValues(firstFieldId, secondFieldId) {
    $(document).on("input", firstFieldId, function () {
      const value = $(this).val();
      $(secondFieldId).val(value);
    });

    $(document).on("input", secondFieldId, function () {
      const value = $(this).val();
      $(firstFieldId).val(value);
    });
  },
  initialize: function () {
    var self = this;
    self.template = _.template($("#reaction-template-template").html());
    self.bricksWithOptionalRegulator = [
      "metabolic-reaction",
      "conversion",
      "multimerization",
      "association",
      "dissociation",
    ];

    self.setEventsToSyncInputValues(
      "#conversion-input-name",
      "#conversion-output-name"
    );
    self.setEventsToSyncInputValues(
      "#multimerization-input-name",
      "#multimerization-output-name"
    );
    self.setEventsToSyncInputValues(
      "#transcription-regulator-name",
      "#transcription-output-name"
    );

    self.bricksWithOptionalRegulator.forEach((type) => {
      const regulatorCheckboxId = "#" + type + "-regulator-checkbox";
      const regulatorNameInputId = "#" + type + "-regulator-name";
      const regulatorTypeInputId = "#" + type + "-regulator-type";
      const multimerCheckboxId = "#" + type + "-multimer-checkbox";
      const inputTableId = "#" + type + "-input-table";
      const outputTableId = "#" + type + "-output-table";
      const multimerCardinalityFieldId = "#" + type + "-multimer-cardinality";

      $(document).on("input", multimerCardinalityFieldId, function () {
        self.updatePreview();
      });

      $(document).on("click", regulatorCheckboxId, function (event) {
        const checked = event.target.checked;

        $(regulatorTypeInputId).attr("disabled", !checked);

        hasRegulatorEdgeTypeSelector =
          type === "multimerization" ||
          type === "association" ||
          type === "dissociation";
        if (hasRegulatorEdgeTypeSelector) {
          const regulatorEdgeTypeSelectorId =
            "#" + type + "-regulator-edge-type";
          $(regulatorEdgeTypeSelectorId).attr("disabled", !checked);
        }

        self.setInputElementStatus(regulatorNameInputId, checked);

        // determine if multimer should be enabled
        const selectedRegulatorType = $(regulatorTypeInputId).val();
        const multimerEnabled =
          checked && self.isMultimerEnabledType(selectedRegulatorType);

        self.setMultimerCheckboxEnabled(type, multimerEnabled);

        self.updatePreview();
      });

      $(document).on("click", multimerCheckboxId, function (event) {
        const checked = event.target.checked;
        self.setInputElementStatus(multimerCardinalityFieldId, checked);
        self.updatePreview();
      });

      $(document).on("input", regulatorNameInputId, function () {
        self.updatePreview();
      });

      $(document).on("change", regulatorTypeInputId, function () {
        // determine if multimer should be enabled
        const selectedRegulatorType = $(regulatorTypeInputId).val();
        const multimerEnabled = self.isMultimerEnabledType(
          selectedRegulatorType
        );
        self.setMultimerCheckboxEnabled(type, multimerEnabled);

        $(multimerCheckboxId).prop("checked", false);
        self.setInputElementStatus(multimerCardinalityFieldId, false);

        self.updatePreview();
      });

      const inputFieldSelector = ":input.template-reaction-textbox";
      const inputSelector = inputTableId + " " + inputFieldSelector;
      $(document).on("input", inputSelector, function () {
        self.updatePreview();
      });

      const inputMoleculeTypeSelector =
        inputTableId + " :input.template-reaction-molecule-type";
      $(document).on("change", inputMoleculeTypeSelector, function () {
        self.updatePreview();
      });

      const outputSelector = outputTableId + " " + inputFieldSelector;
      $(document).on("input", outputSelector, function () {
        self.updatePreview();
      });

      const outputMoleculeTypeSelector =
        outputTableId + " :input.template-reaction-molecule-type";
      $(document).on("change", outputMoleculeTypeSelector, function () {
        self.updatePreview();
      });
    });

    $(document).on("click", "#conversion-residue-checkbox", function (event) {
      const checked = event.target.checked;
      const residueInputElement = $("#conversion-residue-name");
      const enabledClass = "text-input-enabled";
      const disabledClass = "text-input-disabled";
      residueInputElement.attr("disabled", !checked);
      if (checked) {
        residueInputElement.removeClass(disabledClass).addClass(enabledClass);
      } else {
        residueInputElement.removeClass(enabledClass).addClass(disabledClass);
      }

      self.updatePreview();
    });

    $(document).on("input", "#degradation-input-name", function () {
      self.updatePreview();
    });

    $(document).on("change", "#degradation-input-type", function () {
      self.updatePreview();
    });

    $(document).on("input", "#transcription-regulator-name", function () {
      self.updatePreview();
    });

    $(document).on("input", "#transcription-output-name", function () {
      self.updatePreview();
    });

    $(document).on("input", "#translation-regulator-name", function () {
      self.updatePreview();
    });

    $(document).on("input", "#translation-output-name", function () {
      self.updatePreview();
    });

    $(document).on("change", "#conversion-reaction-selector", function () {
      const conversionType = $(this).val();

      if (
        conversionType === "activation" ||
        conversionType === "deactivation"
      ) {
        self.setResidueFieldEnabled(false);
      } else {
        self.setResidueFieldEnabled(true);
      }

      self.updatePreview();
    });

    $(document).on(
      "input",
      "#reaction-top-input-row :input.conversion-modification-residue-name",
      function () {
        self.updatePreview();
      }
    );

    $(document).on(
      "click",
      "#conversion-macromolecule-multimer-checkbox",
      function (event) {
        const checked = event.target.checked;
        self.setInputElementStatus(
          "#conversion-macromolecule-multimer-cardinality",
          checked
        );
        self.updatePreview();
      }
    );

    $(document).on(
      "input",
      "#conversion-macromolecule-multimer-cardinality",
      function () {
        self.updatePreview();
      }
    );

    $(document).on(
      "click",
      "#metabolic-reaction-reversible-checkbox",
      function () {
        self.updatePreview();
      }
    );

    $(document).on(
      "change",
      "#metabolic-reaction-orientation-select",
      function () {
        self.updatePreview();
      }
    );

    $(document).on("change", "#brick-type-select", function () {
      const selectedBrick = $(this).val();
      self.changeTemplateHTMLContent(selectedBrick);
      self.updatePreview();
    });

    $(document).on("click", "#metabolic-reaction-add-input", function () {
      self.addInputFieldForMetabolicReaction();
      const inputDeleteButtons = $(
        "#metabolic-reaction-input-table img.template-reaction-delete-button"
      );
      self.enableImageButtons(inputDeleteButtons);

      self.updatePreview();
    });

    $(document).on("click", "#conversion-add-modification-button", function () {
      self.addModificationForConversion();
      const inputDeleteButtons = $(
        "#reaction-top-input-row img.template-reaction-delete-button"
      );
      self.enableImageButtons(inputDeleteButtons);

      self.updatePreview();
    });

    $(document).on("click", "#association-add-input-button", function () {
      self.addAssociationInput();
      const inputDeleteButtons = $(
        "#association-input-table img.template-reaction-delete-button"
      );
      self.enableImageButtons(inputDeleteButtons);

      self.updatePreview();
    });

    $(document).on("click", "#dissociation-add-output-button", function () {
      self.addDissociationOutput();
      const inputDeleteButtons = $(
        "#dissociation-output-table img.template-reaction-delete-button"
      );
      self.enableImageButtons(inputDeleteButtons);

      self.updatePreview();
    });

    $(document).on(
      "change",
      "#reaction-top-input-row select.conversion-type-dropdown",
      function () {
        const conversionType = $(this).val();
        const residueFieldElement = $(this).next().next();
        if (
          conversionType === "activation" ||
          conversionType === "deactivation"
        ) {
          self.setResidueFieldEnabled(residueFieldElement, false);
        } else {
          self.setResidueFieldEnabled(residueFieldElement, true);
        }

        self.updatePreview();
      }
    );

    $(document).on("click", "#metabolic-reaction-add-output", function () {
      self.addOutputFieldForMetabolicReaction();
      const outputDeleteButtons = $(
        "#metabolic-reaction-output-table img.template-reaction-delete-button"
      );
      self.enableImageButtons(outputDeleteButtons);

      self.updatePreview();
    });

    $(document).on(
      "click",
      "#metabolic-reaction-input-table .template-reaction-delete-button",
      function (event) {
        if ($("#metabolic-reaction-input-table tr").length <= 2) {
          return;
        }
        const target = event.target;
        $(target).closest("tr").remove();
        if ($("#metabolic-reaction-input-table tr").length <= 2) {
          const inputDeleteButtons = $(
            "#metabolic-reaction-input-table img.template-reaction-delete-button"
          );
          self.disableImageButtons(inputDeleteButtons);
        }

        self.updatePreview();
      }
    );

    $(document).on(
      "click",
      "#sbgn-brick-middle-row .template-reaction-delete-button",
      function (event) {
        if ($("#sbgn-brick-middle-row tr").length <= 4) {
          return;
        }
        const target = event.target;
        $(target).closest("tr").remove();
        if ($("#sbgn-brick-middle-row tr").length <= 4) {
          const inputDeleteButtons = $(
            "#sbgn-brick-middle-row img.template-reaction-delete-button"
          );
          self.disableImageButtons(inputDeleteButtons);
        }

        self.updatePreview();
      }
    );

    $(document).on(
      "click",
      "#reaction-top-input-row img.template-reaction-delete-button",
      function (event) {
        if ($("#reaction-top-input-row tr").length <= 2) {
          return;
        }
        const target = event.target;
        $(target).closest("tr").remove();
        if ($("#reaction-top-input-row tr").length <= 2) {
          const inputDeleteButtons = $(
            "#reaction-top-input-row img.template-reaction-delete-button"
          );
          self.disableImageButtons(inputDeleteButtons);
        }

        self.updatePreview();
      }
    );

    $(document).on(
      "click",
      "#metabolic-reaction-output-table .template-reaction-delete-button",
      function (event) {
        if ($("#metabolic-reaction-output-table tr").length <= 2) {
          return;
        }
        const target = event.target;
        $(target).closest("tr").remove();
        if ($("#metabolic-reaction-output-table tr").length <= 2) {
          const outputDeleteButtons = $(
            "#metabolic-reaction-output-table img.template-reaction-delete-button"
          );
          self.disableImageButtons(outputDeleteButtons);
        }

        self.updatePreview();
      }
    );

    ["multimerization", "association", "dissociation"].forEach(function (
      brick
    ) {
      const id = "#" + brick + "-regulator-edge-type";
      $(document).on("change", id, function () {
        self.updatePreview();
      });
    });

    $(document).on(
      "input",
      "#multimerization-macromolecule-multimer-cardinality",
      function () {
        self.updatePreview();
      }
    );

    $(document).on("click", "#create-sbgn-brick", function (evt) {
      // use active chise instance
      var chiseInstance = appUtilities.getActiveChiseInstance();

      // use the assocated cy instance
      var cy = chiseInstance.getCy();

      // get current layout properties for cy
      var currentLayoutProperties = appUtilities.getScratch(
        cy,
        "currentLayoutProperties"
      );

      var templateType = $("#brick-type-select").val();

      if (templateType === "metabolic-reaction") {
        const params = self.getMetabolicReactionParameters();
        chiseInstance.createMetabolicReaction(
          params.inputData,
          params.outputData,
          params.reversible,
          params.regulator,
          params.regulatorMultimer,
          params.orientation
        );
      } else if (templateType === "conversion") {
        const params = self.getConversionParameters();
        chiseInstance.createConversion(
          params.macromolecule,
          params.regulator,
          params.regulatorMultimer,
          params.orientation,
          params.inputInfoboxLabels,
          params.outputInfoboxLabels
        );
      } else if (templateType === "multimerization") {
        const params = self.getMultimerizationParameters();
        chiseInstance.createMultimerization(
          params.macromolecule,
          params.regulator,
          params.regulatorMultimer,
          params.orientation
        );
      } else if (templateType === "association") {
        const params = self.getAssociationParameters();
        self.createComplexProteinFormation(params, chiseInstance);
      } else if (templateType === "dissociation") {
        const params = self.getDissociationParameters();
        self.createComplexProteinFormation(params, chiseInstance);
      } else if (templateType === "degradation") {
        const params = self.getDegradationParameters();
        self.createDegradation(params, chiseInstance);
      } else if (templateType === "transcription") {
        const params = self.getTranscriptionParameters();
        chiseInstance.createTranscription(params.label, params.orientation);
      } else if (templateType === "translation") {
        const params = self.getTranslationParameters();
        chiseInstance.createTranslation(
          params.regulatorLabel,
          params.outputLabel,
          params.orientation
        );
      } else {
        console.error(
          "SBGN Bricks - ReactionTemplateView - Create: Reaction type doesn't exist."
        );
      }

      //Update arrow-scale of newly added edges (newly added elements are selected so we just update selected edges)
      var currentArrowScale = Number($("#arrow-scale").val());
      cy.edges(":selected").style("arrow-scale", currentArrowScale);

      $(self.el).modal("toggle");
    });

    $(document).on("click", "#cancel-sbgn-brick", function (evt) {
      $(self.el).modal("toggle");
    });
  },
  render: function () {
    var self = this;
    self.template = _.template($("#reaction-template-template").html());
    $(self.el).html(self.template);
    const inputDeleteButtons = $(
      "#metabolic-reaction-input-table img.template-reaction-delete-button"
    );
    self.disableImageButtons(inputDeleteButtons);

    const outputDeleteButtons = $(
      "#metabolic-reaction-output-table img.template-reaction-delete-button"
    );
    self.disableImageButtons(outputDeleteButtons);

    $(self.el).modal("show");

    self.chiseInstance = chise({
      networkContainerSelector: "#sbgn-brick-preview-cy-div",
      undoable: false,
    });

    self.cy = self.chiseInstance.getCy();
    self.cy.autounselectify(true);
    self.cy.autoungrabify(true);
    self.cy.userPanningEnabled(false);
    self.cy.userZoomingEnabled(false);

    setTimeout(function () {
      self.cy.resize();
      self.updatePreview();
    }, 500);

    self.brickMetadata = {
      "metabolic-reaction": {
        "input-side-html": $("#reaction-template-left-td").html(),
        "output-side-html": $("#reaction-template-right-td").html(),
        "top-input-row": $("#reaction-top-input-row").html(),
        "help-link": [
          "http://www.sbgnbricks.org/BKO/full/entry/all/BKO:0000585/",
        ],
      },
      conversion: {
        "input-side-html": $("#conversion-template-left-td").html(),
        "output-side-html": $("#conversion-template-right-td").html(),
        "top-input-row": $("#conversion-top-input-row").html(),
        "help-link": [
          "http://www.sbgnbricks.org/BKO/full/entry/all/BKO:0000570/",
        ],
      },
      multimerization: {
        "input-side-html": $("#multimerization-template-left-td").html(),
        "output-side-html": $("#multimerization-template-right-td").html(),
        "top-input-row": $("#multimerization-top-input-row").html(),
        "help-link": [
          "http://www.sbgnbricks.org/BKO/full/entry/all/BKO:0000221/",
        ],
      },
      association: {
        "input-side-html": $("#association-template-left-td").html(),
        "output-side-html": $("#association-template-right-td").html(),
        "top-input-row": $("#association-top-input-row").html(),
        "help-link": [
          "http://www.sbgnbricks.org/BKO/full/entry/all/SBO:0000526/",
        ],
      },
      dissociation: {
        "input-side-html": $("#dissociation-template-left-td").html(),
        "output-side-html": $("#dissociation-template-right-td").html(),
        "top-input-row": $("#dissociation-top-input-row").html(),
        "help-link": [
          "http://www.sbgnbricks.org/BKO/full/entry/all/BKO:0000166/",
        ],
      },
      degradation: {
        "input-side-html": $("#degradation-template-left-td").html(),
        "output-side-html": $("#degradation-template-right-td").html(),
        "top-input-row": $("#degradation-top-input-row").html(),
        "help-link": [
          "http://www.sbgnbricks.org/BKO/full/entry/all/SBO:0000179/",
        ],
      },
      transcription: {
        "input-side-html": $("#transcription-template-left-td").html(),
        "output-side-html": $("#transcription-template-right-td").html(),
        "top-input-row": $("#transcription-top-input-row").html(),
        "help-link": [
          "http://www.sbgnbricks.org/BKO/full/entry/all/SBO:0000183/",
        ],
      },
      translation: {
        "input-side-html": $("#translation-template-left-td").html(),
        "output-side-html": $("#translation-template-right-td").html(),
        "top-input-row": $("#translation-top-input-row").html(),
        "help-link": [
          "http://www.sbgnbricks.org/BKO/full/entry/all/BKO:0000481/",
        ],
      },
    };
    return this;
  },
});

var GridPropertiesView = Backbone.View.extend({
  initialize: function () {},
  copyProperties: function () {
    // use active cy instance
    var cy = appUtilities.getActiveCy();

    // clone default props
    var clonedProps = _.clone(appUtilities.defaultGridProperties);

    // update the scratch pad of cy
    appUtilities.setScratch(cy, "currentGridProperties", clonedProps);

    // return cloned props to make them accessible
    return clonedProps;
  },
  render: function () {
    // use active cy instance
    var cy = appUtilities.getActiveCy();

    // get current grid properties
    var currentGridProperties = appUtilities.getScratch(
      cy,
      "currentGridProperties"
    );

    var self = this;
    self.template = _.template($("#grid-properties-template").html());
    self.template = self.template(currentGridProperties);
    $(self.el).html(self.template);
    bindColorPicker2GridColorInputs();
    $(self.el).modal("show");

    // The following functions give Snap Policy row a radio button functionality
    // and enable Show Grid when Snap to Grid is enabled
    $(document)
      .off("change", "#snap-to-grid")
      .on("change", "#snap-to-grid", function (event) {
        $("#show-grid").prop("checked", true);
        $("#snap-to-alignment-location").val("disabled");

        if (
          $("#snap-to-grid").val() == "disabled" &&
          $("#snap-to-alignment-location").val() == "disabled"
        )
          $("#no-snap").prop("checked", true);
        else $("#no-snap").prop("checked", false);
      });

    $(document)
      .off("change", "#snap-to-alignment-location")
      .on("change", "#snap-to-alignment-location", function (event) {
        $("#snap-to-grid").val("disabled");
        if (
          $("#snap-to-grid").val() == "disabled" &&
          $("#snap-to-alignment-location").val() == "disabled"
        )
          $("#no-snap").prop("checked", true);
        else $("#no-snap").prop("checked", false);
      });

    $(document)
      .off("click", "#no-snap")
      .on("click", "#no-snap", function (event) {
        $("#snap-to-grid").val("disabled");
        $("#snap-to-alignment-location").val("disabled");
      });

    $(document)
      .off("click", "#save-grid")
      .on("click", "#save-grid", function (evt) {
        // use active cy instance
        var cy = appUtilities.getActiveCy();

        // get current grid properties
        var currentGridProperties = appUtilities.getScratch(
          cy,
          "currentGridProperties"
        );

        currentGridProperties.showGrid =
          document.getElementById("show-grid").checked;
        currentGridProperties.snapToGridOnRelease =
          $("#snap-to-grid").val() == "onRelease";
        currentGridProperties.snapToGridDuringDrag =
          $("#snap-to-grid").val() == "duringDrag";
        currentGridProperties.snapToAlignmentLocationOnRelease =
          $("#snap-to-alignment-location").val() == "onRelease";
        currentGridProperties.snapToAlignmentLocationDuringDrag =
          $("#snap-to-alignment-location").val() == "duringDrag";
        currentGridProperties.gridSize = Number(
          document.getElementById("grid-size").value
        );
        currentGridProperties.gridColor =
          document.getElementById("grid-color").value;
        currentGridProperties.autoResizeNodes =
          document.getElementById("auto-resize-nodes").checked;
        currentGridProperties.showGeometricGuidelines = document.getElementById(
          "show-geometric-guidelines"
        ).checked;
        currentGridProperties.showDistributionGuidelines =
          document.getElementById("show-distribution-guidelines").checked;
        currentGridProperties.showInitPosAlignment = document.getElementById(
          "show-init-Pos-Alignment"
        ).checked;
        currentGridProperties.guidelineTolerance = Number(
          document.getElementById("guideline-tolerance").value
        );
        currentGridProperties.guidelineColor = document.getElementById(
          "geometric-guideline-color"
        ).value;
        currentGridProperties.horizontalGuidelineColor =
          document.getElementById("horizontal-guideline-color").value;
        currentGridProperties.verticalGuidelineColor = document.getElementById(
          "vertical-guideline-color"
        ).value;
        currentGridProperties.initPosAlignmentColor = document.getElementById(
          "init-Pos-Alignment-Color"
        ).value;
        currentGridProperties.geometricAlignmentRange = Number(
          document.getElementById("geometric-alignment-range").value
        );
        currentGridProperties.distributionAlignmentRange = Number(
          document.getElementById("distribution-alignment-range").value
        );

        // Line styles for guidelines
        currentGridProperties.initPosAlignmentLine = $(
          'select[name="init-Pos-Alignment-Line"] option:selected'
        )
          .val()
          .split(",")
          .map(Number);
        (currentGridProperties.lineDash = $(
          'select[id="geometric-Alignment-Line"] option:selected'
        )
          .val()
          .split(",")
          .map(Number)),
          (currentGridProperties.horizontalDistLine = $(
            'select[name="horizontal-Dist-Alignment-Line"] option:selected'
          )
            .val()
            .split(",")
            .map(Number));
        currentGridProperties.verticalDistLine = $(
          'select[name="vertical-Dist-Alignment-Line"] option:selected'
        )
          .val()
          .split(",")
          .map(Number);
        cy.gridGuide({
          drawGrid: currentGridProperties.showGrid,
          gridColor: currentGridProperties.gridColor,
          snapToGridOnRelease: currentGridProperties.snapToGridOnRelease,
          snapToGridDuringDrag: currentGridProperties.snapToGridDuringDrag,
          snapToAlignmentLocationOnRelease:
            currentGridProperties.snapToAlignmentLocationOnRelease,
          snapToAlignmentLocationDuringDrag:
            currentGridProperties.snapToAlignmentLocationDuringDrag,
          gridSpacing: currentGridProperties.gridSize,
          resize: currentGridProperties.autoResizeNodes,
          geometricGuideline: currentGridProperties.showGeometricGuidelines,
          distributionGuidelines:
            currentGridProperties.showDistributionGuidelines,
          initPosAlignment: currentGridProperties.showInitPosAlignment,
          guidelinesTolerance: currentGridProperties.guidelineTolerance,
          guidelinesStyle: {
            initPosAlignmentLine: currentGridProperties.initPosAlignmentLine,
            lineDash: currentGridProperties.lineDash,
            horizontalDistLine: currentGridProperties.horizontalDistLine,
            verticalDistLine: currentGridProperties.verticalDistLine,
            strokeStyle: currentGridProperties.guidelineColor,
            horizontalDistColor: currentGridProperties.horizontalGuidelineColor,
            verticalDistColor: currentGridProperties.verticalGuidelineColor,
            initPosAlignmentColor: currentGridProperties.initPosAlignmentColor,
            geometricGuidelineRange:
              currentGridProperties.geometricAlignmentRange,
            range: currentGridProperties.distributionAlignmentRange,
          },
        });

        // reset current grid properties in scracth pad of cy
        appUtilities.setScratch(
          cy,
          "currentGridProperties",
          currentGridProperties
        );

        $(self.el).modal("toggle");
        $(document).trigger("saveGridProperties", cy);
      });

    $(document)
      .off("click", "#default-grid")
      .on("click", "#default-grid", function (evt) {
        var currentGridProperties = self.copyProperties();
        self.template = _.template($("#grid-properties-template").html());
        self.template = self.template(currentGridProperties);
        $(self.el).html(self.template);
        bindColorPicker2GridColorInputs();
      });

    return this;
  },
});

// If the value includes ' ' char/s replace them with '_' char
// to use it as part of html selector
function sanitizeForHtml(val) {
  return val.replaceAll(" ", "_");
}

function getFontFamilyOptions() {
  return [
    { value: "", label: "" },
    { value: "Helvetica", label: "Helvetica" },
    { value: "Arial", label: "Arial" },
    { value: "Calibri", label: "Calibri" },
    { value: "Cambria", label: "Cambria" },
    { value: "Comic Sans MS", label: "Comic Sans MS" },
    { value: "Consolas", label: "Consolas" },
    { value: "Corsiva", label: "Corsiva" },
    { value: "Courier New", label: "Courier New" },
    { value: "Droid Sans", label: "Droid Sans" },
    { value: "Droid Serif", label: "Droid Serif" },
    { value: "Georgia", label: "Georgia" },
    { value: "Impact", label: "Impact" },
    { value: "Lato", label: "Lato" },
    { value: "Roboto", label: "Roboto" },
    { value: "Source Sans Pro", label: "Source Sans Pro" },
    { value: "Syncopate", label: "Syncopate" },
    { value: "Times New Roman", label: "Times New Roman" },
    { value: "Trebuchet MS", label: "Trebuchet MS" },
    { value: "Ubuntu", label: "Ubuntu" },
    { value: "Verdana", label: "Verdana" },
  ];
}

function getFontWeightOptions() {
  return [
    { value: "", label: "" },
    { value: "lighter", label: "Lighter" },
    { value: "normal", label: "Normal" },
    { value: "bold", label: "Bold" },
    { value: "bolder", label: "Bolder" },
  ];
}

function getFontStyleOptions() {
  return [
    { value: "", label: "" },
    { value: "normal", label: "Normal" },
    { value: "italic", label: "Italic" },
    { value: "oblique", label: "Oblique" },
  ];
}

function generateFontPropertiesRows(selectorPrefix, labelPrefix, properties) {
  var html = "";

  var familyOptStyle = [
    {
      name: "font-family",
      value: function (ff) {
        return ff;
      },
    },
  ];

  html += wrapToTr([
    generateLabelTd("Family", labelPrefix),
    generateSelectListTd(
      getFontFamilyOptions(),
      properties.fontFamily,
      selectorPrefix,
      "font-family",
      familyOptStyle
    ),
  ]);

  html += wrapToTr([
    generateLabelTd("Size", labelPrefix),
    generateIntegerInputBoxTd(selectorPrefix, "font-size", properties.fontSize),
  ]);

  html += wrapToTr([
    generateLabelTd("Weight", labelPrefix),
    generateSelectListTd(
      getFontWeightOptions(),
      properties.fontWeight,
      selectorPrefix,
      "font-weight"
    ),
  ]);

  html += wrapToTr([
    generateLabelTd("Type", labelPrefix),
    generateSelectListTd(
      getFontStyleOptions(),
      properties.fontStyle,
      selectorPrefix,
      "font-style"
    ),
  ]);

  html += wrapToTr([
    generateLabelTd("Color", labelPrefix),
    generateColorInputBoxTd(selectorPrefix, "font-color", properties.fontColor),
  ]);

  return html;
}

function generateColorInputBoxTd(selectorPrefix, propName, value) {
  var id = generateInputId(propName, selectorPrefix);
  var html =
    '<input id="' +
    id +
    '"' +
    ' class="inspector-input-box"' +
    ' type="color"' +
    ' name="' +
    id +
    '"' +
    ' value="' +
    value +
    '"' +
    "/>";

  return wrapToTd(html);
}

function generateIntegerInputBoxTd(selectorPrefix, propName, value) {
  var html =
    '<input id="' +
    generateInputId(propName, selectorPrefix) +
    '"' +
    ' type="text"' +
    ' min="1"' +
    ' class="sbgn-input-small layout-text integer-input"' +
    ' value="' +
    value +
    '"' +
    "/>";

  return wrapToTd(html);
}

function generateInputId(propName, selectorPrefix, selectorPostfix) {
  var pretext = selectorPrefix ? selectorPrefix + "-" : "";
  var posttext = selectorPostfix ? "-" + selectorPostfix : "";
  return pretext + propName + posttext;
}

function generateSelectBoxNameSelector(propName, selectorPrefix) {
  var id = generateInputId(propName, selectorPrefix, "select-box");
  var selector = 'select[name="' + id + '"] option:selected';

  return selector;
}

function generateSelectListTd(
  options,
  selectedVal,
  selectorPrefix,
  propName,
  optionStyle
) {
  var html = "";
  var selectboxId = generateInputId(propName, selectorPrefix, "select-box");
  var selectBoxOpenHtml =
    '<select id="' +
    selectboxId +
    '"' +
    ' class="input-medium layout-text"' +
    ' name="' +
    selectboxId +
    '"' +
    ">";

  html += selectBoxOpenHtml;

  var getSelectedStr = function (optionVal) {
    return optionVal === selectedVal ? " selected" : "";
  };

  options.forEach(function (option) {
    var optionVal = option.value;
    var postfix = optionVal ? optionVal : "none";
    postfix = sanitizeForHtml(postfix);
    var optionLabel = option.label;

    var styleStr = "";

    if (optionStyle && optionStyle.length > 0) {
      var styleStr = ' style="';
      optionStyle.forEach(function (style) {
        var val =
          typeof style.value == "function" ? style.value(optionVal) : optionVal;
        styleStr += style.name + ": " + val + ";";
      });
      styleStr += '"';
    }

    var optionId = generateInputId(propName, selectorPrefix, postfix);
    var optionHtml =
      '<option id="' +
      optionId +
      '"' +
      ' value="' +
      optionVal +
      '"' +
      styleStr +
      getSelectedStr(optionVal) +
      ">" +
      option.label +
      "</option>";

    html += optionHtml;
  });

  html += "</select>";

  return wrapToTd(html);
}

function generateLabelTd(mainText, prefix, postfix) {
  prefix = prefix ? prefix + " " : "";
  postfix = postfix ? " " + postfix : "";
  label = prefix + mainText + postfix;

  return wrapToTd('<span class="add-on layout-text">' + label + "</span>");
}

function wrapToTd(innerHtml) {
  var html = "<td>";
  html += innerHtml;
  html += "</td>";

  return html;
}

function wrapToTr(tdList) {
  var html = "<tr>";

  tdList.forEach(function (td) {
    html += td;
  });

  html += "</tr>";

  return html;
}

var FontPropertiesView = Backbone.View.extend({
  defaultFontProperties: {
    fontFamily: "",
    fontSize: "",
    fontWeight: "",
    fontStyle: "",
    fontColor: "",
  },
  currentFontProperties: undefined,
  selectorPrefix: "font-properties",
  copyProperties: function () {
    this.currentFontProperties = _.clone(this.defaultFontProperties);
  },
  initialize: function () {
    var self = this;
    self.copyProperties();
    self.defaultFontProperties.generateFontPropertiesRows = function () {
      return generateFontPropertiesRows(
        self.selectorPrefix,
        "",
        self.currentFontProperties
      );
    };
    self.template = _.template($("#font-properties-template").html());
    self.template = self.template(self.defaultFontProperties);
  },
  extendProperties: function (eles) {
    var chiseInstance = appUtilities.getActiveChiseInstance();

    var self = this;
    var commonProperties = {};

    // Get common properties. Note that we check the data field for labelsize property and css field for other properties.
    var commonFontSize = parseInt(
      chiseInstance.elementUtilities.getCommonProperty(
        eles,
        "font-size",
        "data"
      )
    );
    var commonFontWeight = chiseInstance.elementUtilities.getCommonProperty(
      eles,
      "font-weight",
      "data"
    );
    var commonFontFamily = chiseInstance.elementUtilities.getCommonProperty(
      eles,
      "font-family",
      "data"
    );
    var commonFontStyle = chiseInstance.elementUtilities.getCommonProperty(
      eles,
      "font-style",
      "data"
    );
    var commonFontColor = chiseInstance.elementUtilities.getCommonProperty(
      eles,
      "color",
      "data"
    );

    if (commonFontSize != null) {
      commonProperties.fontSize = commonFontSize;
    }

    if (commonFontWeight != null) {
      commonProperties.fontWeight = commonFontWeight;
    }

    if (commonFontFamily != null) {
      commonProperties.fontFamily = commonFontFamily;
    }

    if (commonFontStyle != null) {
      commonProperties.fontStyle = commonFontStyle;
    }

    if (commonFontColor != null) {
      commonProperties.fontColor = commonFontColor;
    }

    self.currentFontProperties = $.extend(
      {},
      this.defaultFontProperties,
      commonProperties
    );
  },
  render: function (eles) {
    var self = this;
    self.extendProperties(eles);
    self.template = _.template($("#font-properties-template").html());
    self.template = self.template(self.currentFontProperties);
    $(self.el).html(self.template);
    colorPickerUtils.bindPicker2Input(
      "#" + generateInputId("font-color", self.selectorPrefix),
      null
    );
    $(self.el).modal("show");

    $(document)
      .off("click", "#set-font-properties")
      .on("click", "#set-font-properties", function (evt) {
        // use the active chise instance
        var chiseInstance = appUtilities.getActiveChiseInstance();

        // use the associated cy instance
        var cy = chiseInstance.getCy();

        var data = {};

        var fontsize = $(
          "#" + generateInputId("font-size", self.selectorPrefix)
        ).val();
        var fontfamily = $(
          generateSelectBoxNameSelector("font-family", self.selectorPrefix)
        ).val();
        var fontweight = $(
          generateSelectBoxNameSelector("font-weight", self.selectorPrefix)
        ).val();
        var fontstyle = $(
          generateSelectBoxNameSelector("font-style", self.selectorPrefix)
        ).val();
        var fontcolor = $(
          "#" + generateInputId("font-color", self.selectorPrefix)
        ).val();

        if (fontsize != "") {
          data["font-size"] = parseInt(fontsize);
        }

        if (fontfamily != "") {
          data["font-family"] = fontfamily;
        }

        if (fontweight != "") {
          data["font-weight"] = fontweight;
        }

        if (fontstyle != "") {
          data["font-style"] = fontstyle;
        }

        if (fontcolor != "") {
          data["color"] = fontcolor;
        }

        var keys = Object.keys(data);

        if (keys.length === 0) {
          return;
        }

        var validAction = false; // If there is nothing to change the action is not valid

        for (var i = 0; i < eles.length; i++) {
          var ele = eles[i];

          keys.forEach(function (key, idx) {
            // If there is some property to change signal that the action is valid.
            if (data[key] != ele.data(key)) {
              validAction = true;
            }
          });

          if (validAction) {
            break;
          }
        }

        if (validAction === false) {
          $(self.el).modal("toggle");
          return;
        }

        chiseInstance.changeFontProperties(eles, data);

        self.copyProperties();

        $(self.el).modal("toggle");
        $(document).trigger("saveFontProperties", cy);
      });

    return this;
  },
});

var InfoboxPropertiesView = Backbone.View.extend({
  currentProperties: null,
  initialize: function () {},
  propsMap: {
    fontFamily: "font-family",
    fontSize: "font-size",
    fontWeight: "font-weight",
    fontStyle: "font-style",
    fontColor: "font-color",
    borderColor: "border-color",
    fillColor: "background-color",
    borderWidth: "border-width",
    shapeName: "shape-name",
  },
  selectorPrefix: "infobox-properties",
  fontLabelPrefix: "Font ",
  updateCurrentProperties: function (infobox) {
    var self = this;
    var infoboxStyle = infobox.style;

    self.currentProperties = {};

    for (var prop in this.propsMap) {
      var mappedProp = this.propsMap[prop];
      self.currentProperties[prop] = infoboxStyle[mappedProp];
    }

    self.currentProperties.generateSelectShapeRow = function () {
      var chiseInstance = appUtilities.getActiveChiseInstance();
      var cy = appUtilities.getActiveCy();
      var elementUtilities = chiseInstance.elementUtilities;
      var parent = chiseInstance.classes
        .getAuxUnitClass(infobox)
        .getParent(infobox, cy);
      var shapeListFcn;

      switch (infobox.clazz) {
        case "state variable":
          shapeListFcn = elementUtilities.getStateVarShapeOptions;
          break;
        case "unit of information":
          shapeListFcn = elementUtilities.getUnitOfInfoShapeOptions;
          break;
        case "residue variable":
          shapeListFcn = elementUtilities.getResidueShapeOptions;
          break;
        case "binding region":
          shapeListFcn = elementUtilities.getBindingRegionShapeOptions;
          break;
      }

      shapeList = shapeListFcn(parent.data("class"));

      if (shapeList.length <= 1) {
        return "";
      }

      var options = [];

      shapeList.forEach(function (shapeName) {
        options.push({
          value: shapeName,
          label: shapeName,
        });
      });

      return wrapToTr([
        generateLabelTd("Shape", null),
        generateSelectListTd(
          options,
          self.currentProperties.shapeName,
          self.selectorPrefix,
          "shape-name"
        ),
      ]);
    };

    self.currentProperties.generateFontPropertiesRows = function () {
      return generateFontPropertiesRows(
        self.selectorPrefix,
        self.fontLabelPrefix,
        self.currentProperties
      );
    };

    self.currentProperties.generateSetAsDefaultText = function () {
      var chiseInstance = appUtilities.getActiveChiseInstance();
      var cy = appUtilities.getActiveCy();
      var parent = chiseInstance.classes
        .getAuxUnitClass(infobox)
        .getParent(infobox, cy);
      var classInfo = appUtilities.transformClassInfo(parent.data("class"));
      var infoboxInfoMap = {
        "state variable": "State Variable",
        "unit of information": "Unit of Information",
        "residue variable": "Residue Variable",
        "binding region": "Binding Region",
      };
      var infoboxInfo = infoboxInfoMap[infobox.clazz];

      return "Set as Default for " + infoboxInfo + " of " + classInfo;
    };
  },
  render: function (node, index) {
    var self = this;
    var infoboxObj = node.data("statesandinfos")[index];

    var inputTypes = {
      "font-size": "regular",
      "font-family": "selectbox",
      "font-weight": "selectbox",
      "font-style": "selectbox",
      "font-color": "regular",
      "border-color": "regular",
      "background-color": "regular",
      "border-width": "regular",
      "shape-name": "selectbox",
    };

    self.updateCurrentProperties(infoboxObj);
    self.template = _.template($("#infobox-properties-template").html());
    self.template = self.template(self.currentProperties);
    $(self.el).html(self.template);
    colorPickerUtils.bindPicker2Input("#infobox-properties-border-color", null);
    colorPickerUtils.bindPicker2Input(
      "#infobox-properties-background-color",
      null
    );
    colorPickerUtils.bindPicker2Input(
      "#" + generateInputId("font-color", self.selectorPrefix),
      null
    );

    $(self.el).modal("show");

    function readInfoboxProps() {
      var props = {};

      for (prop in self.propsMap) {
        var mappedProp = self.propsMap[prop];
        var val;

        if (inputTypes[mappedProp] == "regular") {
          val = $("#" + generateInputId(mappedProp, self.selectorPrefix)).val();
        } else if (inputTypes[mappedProp] == "selectbox") {
          val = $(
            generateSelectBoxNameSelector(mappedProp, self.selectorPrefix)
          ).val();
        }

        props[mappedProp] = val;
      }

      return props;
    }

    $(document)
      .off("click", "#set-infobox-properties")
      .on("click", "#set-infobox-properties", function (evt) {
        var newProps = readInfoboxProps();

        appUtilities
          .getActiveChiseInstance()
          .updateInfoboxStyle(node, index, newProps);

        $(self.el).modal("toggle");
      });

    $(document)
      .off("click", "#set-as-default-infobox-properties")
      .on("click", "#set-as-default-infobox-properties", function (evt) {
        if (typeof appUtilities.stagedElementStyles === "undefined") {
          appUtilities.stagedElementStyles = [];
        }

        var chiseInstance = appUtilities.getActiveChiseInstance();
        var cy = appUtilities.getActiveCy();
        var parent = chiseInstance.classes
          .getAuxUnitClass(infoboxObj)
          .getParent(infoboxObj, cy);
        var parentClass = parent.data("class");

        var updates = readInfoboxProps();
        var currentDefaults =
          chiseInstance.elementUtilities.getDefaultProperties(parentClass)[
            infoboxObj.clazz
          ];
        var infoboxStyle = $.extend({}, currentDefaults, updates);
        chiseInstance.setDefaultProperty(
          parentClass,
          infoboxObj.clazz,
          infoboxStyle
        );

        var stagedElement = appUtilities.stagedElementStyles.find(
          (b) => b.element == parentClass
        );
        if (stagedElement) {
          var stagedElementInfoboxStyles = stagedElement.infoBoxStyles.find(
            (b) => b.clazz == infoboxObj.clazz
          );
          if (stagedElementInfoboxStyles) {
            stagedElementInfoboxStyles.styles = infoboxStyle;
          } else {
            stagedElement.infoBoxStyles.push({
              clazz: infoboxObj.clazz,
              styles: infoboxStyle,
            });
          }
        } else {
          appUtilities.stagedElementStyles.push({
            element: parentClass,
            type: "node",
            styles: [],
            infoBoxStyles: [{ clazz: infoboxObj.clazz, styles: infoboxStyle }],
          });
        }
      });
  },
});

// var AnnotationListView = Backbone.View.extend({
// });

var AnnotationListView = Backbone.View.extend({
  elements: [],
  el: "#annotations-container",
  initialize: function () {
    this.listenTo(this.model, "add", this.addAnnotationElementView);
    this.listenTo(this.model, "destroy", this.resetAndPopulate);
    this.resetAndPopulate();
  },
  events: {
    "click #annotations-add-button": "createAnnotation",
  },
  resetAndPopulate: function () {
    this.elements = [];
    this.render();
    // populate from the model
    var self = this;
    this.model.forEach(function (item) {
      self.addAnnotationElementView(item);
    });
  },
  createAnnotation: function (e) {
    var Annotation = this.model.model;

    // use the most recently selected database option for the new annotation
    var newAnnot = this.model.create({
      cyParent: this.model.cyParent, 
      selectedDB: Annotation.lastSelectedDB
    });
  },
  addAnnotationElementView: function (annotationModel) {
    var view = new AnnotationElementView({ model: annotationModel });
    this.elements.push(view);
    this.$el.find("p#annotations-small-helptext").remove();
    this.$el.children("div").first().append(view.render().el);
  },
  render: function () {
    this.template = _.template($("#annotation-list-template").html());
    this.$el.empty();
    var renderedElement = [];
    for (var i = 0; i < this.elements.length; i++) {
      renderedElement.push(this.elements[i].render().$el.html());
    }
    this.$el.html(this.template({ elements: renderedElement }));
    return this;
  },
});

var AnnotationElementView = Backbone.View.extend({
  //status is: unchecked, pending, validated, error
  previousSelectedRelation: null, // convenience variable, to check change in controlled vocabulary mode
  tagName: "div",
  initialize: function () {
    /**
     * We need to debounce the text input, but if we do that when defining events normally, we lose the context (this)
     * So we need to bind this event manually here, after other events have been defined (this is done before initialize)
     * This is done through delegateEvents
     */
    var eventsHash = this.events; // get all defined events
    eventsHash["input .annotations-object-identifier"] = _.debounce(
      this.valueChangeHandler,
      1000
    ); // add the one that need debounce
    this.delegateEvents(eventsHash); // redefine all events with delegate

    /** bind events triggered on change of model */
    this.listenTo(this.model, "change:status", this.statusChangeHandler);
  },
  events: {
    "change .annotations-db-list": "dbChangeHandler",
    "change .annotations-vocabulary-list": "vocabularyChangeHandler",
    "click .annotations-retry-validation": "retryHandler",
    "click .delete-annotation": "deleteHandler",
    //"input .annotations-object-identifier": "valueChangeHandler" <-- see initialize
  },
  dbChangeHandler: function (e) {
    var selectedDBkey = $(e.currentTarget).val();
    if (this.underControlledMode()) {
      // remember this database selection for new annotations in all open networks
      this.model.constructor.lastSelectedDB = selectedDBkey;

      this.model.set("selectedDB", selectedDBkey);
      this.model.save();
      this.launchValidation();
    } else {
      if (
        selectedDBkey &&
        !(selectedDBkey.length === 0 || !selectedDBkey.trim())
      ) {
        // real value provided
        var globalProp = this.model.constructor.userDefinedProperties;
        if (!_.contains(globalProp, selectedDBkey)) {
          globalProp.push(selectedDBkey);
        }
        this.model.set("selectedDB", selectedDBkey);
        this.model.save();
        this.render();
      }
    }
  },
  valueChangeHandler: function (e) {
    var identifier = $(e.currentTarget).val();
    this.model.set("annotationValue", identifier);
    this.model.save();
    if (this.underControlledMode()) {
      this.launchValidation();
    }
  },
  vocabularyChangeHandler: function (e) {
    var relation = $(e.currentTarget).val();
    var previouslyControlledMode = this.underControlledMode(
      this.previousSelectedRelation
    );
    var nowControlledMode = this.underControlledMode(relation);
    this.model.set("selectedRelation", relation);

    if (previouslyControlledMode && !nowControlledMode) {
      // went from controlled into uncontrolled mode, reset key
      this.model.set("selectedDB", null);
      // validation cannot be applied, considered always valid
      this.model.set("status", "validated");
    } else if (!previouslyControlledMode && nowControlledMode) {
      // went from uncontrolled to controlled, restore the most recently selected database
      this.model.set("selectedDB", this.model.constructor.lastSelectedDB);
      // reset validation status
      this.model.set("status", "unchecked");
    }

    this.model.save();
    this.render();
  },
  retryHandler: function (e) {
    this.launchValidation();
  },
  statusChangeHandler: function (annotationModel) {
    this.render();
  },
  deleteHandler: function (e) {
    this.model.destroy();
    this.remove();
  },
  underControlledMode: function (relation) {
    if (relation) {
      return this.model.constructor.vocabulary[relation].controlled;
    } else {
      return this.model.constructor.vocabulary[
        this.model.get("selectedRelation")
      ].controlled;
    }
  },
  render: function () {
    this.template = _.template($("#annotation-element-template").html());
    this.$el.empty();
    this.$el.html(
      this.template({
        vocabulary: this.model.constructor.vocabulary,
        dbList: this.model.constructor.dbList,
        userDefinedProperties: this.model.constructor.userDefinedProperties,
        status: this.model.get("status"),
        index: this.model.collection.indexOf(this.model),
        selectedDB: this.model.get("selectedDB"),
        selectedRelation: this.model.get("selectedRelation"),
        annotationValue: this.model.get("annotationValue"),
      })
    );
    this.previousSelectedRelation = this.model.get("selectedRelation"); // save the value of relation, for comparison
    return this;
  },
  launchValidation: function () {
    var index = this.model.collection.indexOf(this.model);
    var selectedDBkey = this.model.get("selectedDB");
    var identifier = this.model.get("annotationValue");
    // we don't need to validate if the input is empty or blank
    if (identifier && !(identifier.length === 0 || !identifier.trim())) {
      this.model.set("status", "pending");
      var validateAnnotation = this.model.get("validateAnnotation");
      var self = this;
      validateAnnotation(selectedDBkey, identifier, function (err, result) {
        if (err) {
          self.model.set("status", "error");
          self.model.save();
          console.error("validation error", err);
          return;
        }
        // result contains the validated url
        self.model.set("status", "validated");
        self.model.set("annotationValue", result);
        self.model.save();
        self.render();
      });
    }
  },
});

function bindColorPicker2GridColorInputs() {
  const ids = [
    "#grid-color",
    "#init-Pos-Alignment-Color",
    "#geometric-guideline-color",
    "#horizontal-guideline-color",
    "#vertical-guideline-color",
  ];
  for (let i = 0; i < ids.length; i++) {
    colorPickerUtils.bindPicker2Input(ids[i], null);
  }
}

function handleDuplicateGenes(geneSymbolsArray) {
  const hasDuplicate = (array) => new Set(array).size !== array.length;
  if (hasDuplicate(geneSymbolsArray)) {
    new DuplicateGeneGiven({
      el: "#prompt-duplicateGeneGiven-table",
      gene: "",
    }).render();
    return true;
  }
  return false;
}

async function handleGeneDoesNotExist(geneSymbolsArray) {
  const chiseInstance = appUtilities.getActiveChiseInstance();
  for (gene of geneSymbolsArray) {
    try {
      let q = `https://www.pathwaycommons.org/pc2/search?q=${gene}`;

      const data = await $.ajax({
        type: "get",
        url: "/utilities/testURL",
        data: { url: q },
      });
      let { numHits } = JSON.parse(data.response.body);
      if (numHits === 0) {
        new GeneNotExist({
          el: "#prompt-geneNotExist-table",
          gene,
        }).render();
        return true;
      }
    } catch (error) {
      new PromptRequestTimedOutView({
        el: "#prompt-requestTimedOut-table",
      }).render();
      return true;
    }
  }
  return false;
}




module.exports = {
  //  BioGeneView: BioGeneView,
  MergeNodesErrorView: MergeNodesErrorView,
  DatabasePropertiesView: DatabasePropertiesView,
  MergeNodesView: MergeNodesView,
  SearchNodesView: SearchNodesView,
  LoadEntireContentView:LoadEntireContentView,
  PushActiveTabsView:PushActiveTabsView,
  ChemicalView: ChemicalView,
  LayoutPropertiesView: LayoutPropertiesView,
  ColorSchemeInspectorView: ColorSchemeInspectorView,
  MapTabGeneralPanel: MapTabGeneralPanel,
  MapTabLabelPanel: MapTabLabelPanel,
  MapTabLocalDBSettings: MapTabLocalDBSettings,
  MapTabRearrangementPanel: MapTabRearrangementPanel,
  experimentTabPanel: experimentTabPanel,
  simulationTabPanel: simulationTabPanel,
  SimulationPanelView: SimulationPanelView,
  //GeneralPropertiesView: GeneralPropertiesView,
  // ActiveTabPushSuccessView: ActiveTabPushSuccessView,
  NeighborhoodQueryView: NeighborhoodQueryView,
  NeighborhoodQueryViewLocalDB: NeighborhoodQueryViewLocalDB,
  PathsBetweenQueryView: PathsBetweenQueryView,
  PathsBetweenQueryViewLocalDB: PathsBetweenQueryViewLocalDB,
  PathsFromToQueryView: PathsFromToQueryView,
  PathsFromToQueryViewLocalDB: PathsFromToQueryViewLocalDB,
  CommonStreamQueryView: CommonStreamQueryView,
  CommonStreamQueryViewLocalDB: CommonStreamQueryViewLocalDB,
  UpStreamQueryViewLocalDB: UpStreamQueryViewLocalDB,
  DownStreamQueryViewLocalDB: DownStreamQueryViewLocalDB,
  PathsByURIQueryView: PathsByURIQueryView,
  MapByWPIDQueryView: MapByWPIDQueryView,
  MapByReactomeIDQueryView: MapByReactomeIDQueryView,
  PromptSaveView: PromptSaveView,
  FileSaveView: FileSaveView,
  SaveUserPreferencesView: SaveUserPreferencesView,
  LoadUserPreferencesView: LoadUserPreferencesView,
  PromptConfirmationView: PromptConfirmationView,
  PromptMapTypeView: PromptMapTypeView,
  PromptSIFTopologyGroupingWarning: PromptSIFTopologyGroupingWarning,
  PromptInvalidFileView: PromptInvalidFileView,
  PromptInvalidTypeWarning: PromptInvalidTypeWarning,
  SifMapWarning: SifMapWarning,
  PromtErrorPD2AF: PromtErrorPD2AF,
  PromptFileConversionErrorView: PromptFileConversionErrorView,
  ExportErrorView: ExportErrorView,
  ReactionTemplateView: ReactionTemplateView,
  GridPropertiesView: GridPropertiesView,
  FontPropertiesView: FontPropertiesView,
  InfoboxPropertiesView: InfoboxPropertiesView,
  AnnotationListView: AnnotationListView,
  AnnotationElementView: AnnotationElementView,
  PromptInvalidURIView: PromptInvalidURIView,
  PromptInvalidWPIDView: PromptInvalidWPIDView,
  PromptInvalidReactomeIDView: PromptInvalidReactomeIDView,
  PromptInvalidURIWarning: PromptInvalidURIWarning,
  PromptInvalidWPIDWarning: PromptInvalidWPIDWarning,
  PromptInvalidReactomeIDWarning: PromptInvalidReactomeIDWarning,
  PromptInvalidURLWarning: PromptInvalidURLWarning,
  PromptInvalidImageWarning: PromptInvalidImageWarning,
  PromptInvalidEdgeWarning: PromptInvalidEdgeWarning,
  PromptReversedEdgeWarning: PromptReversedEdgeWarning,
  PromptSbmlConversionErrorView: PromptSbmlConversionErrorView,
  sbmlKineticLawView: sbmlKineticLawView,
  SimulationPropertiesView: SimulationPropertiesView,
};
