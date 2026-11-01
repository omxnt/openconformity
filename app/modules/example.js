/**
 * The example project: a small production machine with a drive unit
 * behind guarding, an interlocked access door and an emergency stop,
 * assessed under the Machinery Regulation. Every entity type and every
 * relationship type of the metamodel is used, and every attribute of
 * every type holds a value somewhere, every entity carries a diagram, a
 * placeholder where nothing is drawn yet, and its legislation, its
 * requirements, its phases and its hazards read as the library names
 * them, so the example shows what goes where and serves as a fixture
 * for testing, held to the metamodel by the tests. It is held in the schema's own file shape and loaded
 * through the ordinary open path, gates and all, so a schema change
 * that breaks it breaks a test before it breaks a user. Its source is
 * sources/example.json, saved from the software, and this module is a
 * copy of it.
 *
 * The content is illustrative and holds no engineering judgement about
 * any real machine. The Regulation's clauses are quoted as the Official
 * Journal has them. No text from any standard is reproduced: what a
 * clause concerns is said in the example's own words, and the guidance
 * fields hold the manufacturer's own reading. The notified body and the
 * specification that is not harmonised are placeholders, and nothing
 * real is named as carrying no presumption of conformity.
 */

export const EXAMPLE_PROJECT = {
  "format": "openconformity-project",
  "schemaVersion": 2,
  "name": "Example project",
  "attributes": {
    "designation": "EX-1",
    "organisation": "openconformity",
    "description": "The example machine that ships with the software: a small production machine with a drive unit behind guarding, an interlocked access door and an emergency stop, assessed under the Machinery Regulation. Every entity type and relationship the metamodel offers is used, and every field holds something, so the example shows what goes where and serves as a fixture for testing. The content is illustrative and carries no engineering judgement about any real machine.",
    "revisions": "0.1\t2026-02-10\tL. Berg\tFirst draft from the design review, the elements and the hazards identified.\n0.2\t2026-03-18\tL. Berg\tScenarios rated by the risk matrix, protective measures and safety functions allocated.\n1.0\t2026-05-04\tM. Okafor\tReleased for the technical file. Requirements and verifications added, every verification run.\n1.1\t2026-09-26\tM. Okafor\tThe protected supply moved from elimination to protection after the review of HAZ-007.\n1.2\t2026-11-01\tL. Berg\tThe legislation, the phases and the hazards aligned with the library, and a placeholder diagram on every entity.",
    "estimationMethod": "Risk matrix (ISO/TR 14121-2:2012, 6.2.2)",
    "notes": "Reload the example from the File menu at any time to see it as shipped."
  },
  "counters": {
    "LEG": 3,
    "HST": 5,
    "OSP": 2,
    "CAS": 3,
    "NTB": 2,
    "ESR": 21,
    "HSR": 9,
    "OSR": 2,
    "REQ": 6,
    "VER": 5,
    "HAZ": 8,
    "SCN": 5,
    "PRM": 9,
    "SAF": 5,
    "ELM": 10,
    "ACT": 4,
    "TSK": 5,
    "PHS": 5,
    "F": 17
  },
  "folders": [
    {
      "id": "F-1",
      "name": "Legislation and standards",
      "parent": null,
      "order": 0
    },
    {
      "id": "F-2",
      "name": "European legislation",
      "parent": "F-1",
      "order": 0
    },
    {
      "id": "F-3",
      "name": "Conformity assessments",
      "parent": "F-1",
      "order": 1
    },
    {
      "id": "F-4",
      "name": "Harmonised standards",
      "parent": "F-1",
      "order": 2
    },
    {
      "id": "F-5",
      "name": "Other specifications",
      "parent": "F-1",
      "order": 3
    },
    {
      "id": "F-6",
      "name": "System and hazards",
      "parent": null,
      "order": 1
    },
    {
      "id": "F-7",
      "name": "System elements",
      "parent": "F-6",
      "order": 0
    },
    {
      "id": "F-8",
      "name": "System actors",
      "parent": "F-6",
      "order": 1
    },
    {
      "id": "F-9",
      "name": "System phases",
      "parent": "F-6",
      "order": 2
    },
    {
      "id": "F-10",
      "name": "Risks and measures",
      "parent": null,
      "order": 2
    },
    {
      "id": "F-11",
      "name": "Accident scenarios",
      "parent": "F-10",
      "order": 0
    },
    {
      "id": "F-12",
      "name": "Protective measures",
      "parent": "F-10",
      "order": 1
    },
    {
      "id": "F-13",
      "name": "Safety functions",
      "parent": "F-10",
      "order": 2
    },
    {
      "id": "F-14",
      "name": "Requirements definition",
      "parent": null,
      "order": 3
    },
    {
      "id": "F-15",
      "name": "System requirements",
      "parent": "F-14",
      "order": 0
    },
    {
      "id": "F-16",
      "name": "System verifications",
      "parent": "F-14",
      "order": 1
    }
  ],
  "entities": [
    {
      "id": "LEG-001",
      "type": "LEG",
      "parent": "F-2",
      "order": 0,
      "attributes": {
        "reference": "Regulation (EU) 2023/1230",
        "title": "Machinery Regulation (MR)",
        "link": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02023R1230-20260727",
        "applicable": "Yes",
        "rationale": "The machine is machinery placed on the Union market, so the Regulation applies in full. It replaces Directive 2006/42/EC from 20 January 2027; machinery placed on the market before that date follows the Directive, and this project assumes placement after it.\nNo exclusion of Annex I applies to this machine.",
        "notes": "The consolidated text is the one on EUR-Lex under the link. Corrigenda are checked at each revision of this project.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Regulation (EU) 2023/1230] Machinery Regulation (MR)&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Regulation (EU) 2023/1230] Machinery</tspan><tspan x=\"180\" y=\"92\">Regulation (MR)</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-001",
      "type": "ESR",
      "parent": "LEG-001",
      "order": 0,
      "attributes": {
        "reference": "Annex III",
        "title": "Essential health and safety requirements relating to the design and construction of machinery or related products",
        "notes": "A heading of Annex III, kept so the clauses beneath it stand as the Regulation files them. It is not assessed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"170px\" viewBox=\"0 0 362 170\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III] Essential health and safety requirements relating to the design and construction of machinery or related products&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;88&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;138&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"88\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"64\">[Annex III] Essential health and</tspan><tspan x=\"180\" y=\"80\">safety requirements relating to the</tspan><tspan x=\"180\" y=\"96\">design and construction of machinery</tspan><tspan x=\"180\" y=\"112\">or related products</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"157\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-002",
      "type": "ESR",
      "parent": "ESR-001",
      "order": 0,
      "attributes": {
        "reference": "Annex III, Part B",
        "title": "General principles",
        "requirement": "1. The manufacturer of machinery or a related product shall ensure that a risk assessment is carried out in order to determine the essential health and safety requirements which apply to the machinery or related product. The machinery or related product shall then be designed and constructed to eliminate hazards or, if that is not possible, to minimise all relevant risks, taking into account the results of the risk assessment.\n\nBy the iterative process of risk assessment and risk reduction referred to in the first subparagraph, the manufacturer shall:\n\n(a) determine the limits of the machinery or related product, which include the intended use and any reasonably foreseeable misuse thereof;\n\n(b) identify the hazards that may be generated by the machinery or related product and the associated hazardous situations;\n\n(c) estimate the risks, taking into account the severity of the possible injury or damage to health and the probability of its occurrence;\n\n(d) evaluate the risks, with a view to determining whether risk reduction is required, in accordance with the objective of this Regulation;\n\n(e) eliminate the hazards or reduce the risks associated with these hazards by application of protective measures, in the order of priority established in section 1.1.2(b).\n\nThe risk assessment and risk reduction shall include hazards that might arise during the lifecycle of the machinery or related product that are foreseeable at the time of placing the machinery or related product on the market as an intended evolution of its fully or partially self-evolving behaviour or logic as a result of the machinery or related product designed to operate with varying levels of autonomy. The risk assessment and risk reduction shall include risks resulting from interactions between machinery in order to achieve the same end that are arranged and controlled so that they function as an integral whole, thus forming machinery as defined in Article 3, point 1, point (d).\n\n2. The obligations laid down by the essential health and safety requirements only apply when the corresponding hazard exists for the machinery or related product in question when it is used under the conditions foreseen by the manufacturer or in foreseeable abnormal situations. However, the principles of safety integration established in section 1.1.2 and the obligations concerning marking of machinery or related products referred to in section 1.7.3, and instructions for use referred to in section 1.7.4 apply in all cases.\n\n3. The essential health and safety requirements laid down in this Annex are mandatory; however, taking into account the state of the art, it may not be possible to meet the objectives set by them. In that event, the machinery or related product shall, as far as possible, be designed and constructed with the purpose of approaching those objectives.\n\n4. This Annex is organised into six chapters. The first chapter is of general scope and applicable to all machinery or related products. The other chapters refer to certain sorts of more specific hazards. Nevertheless, it is essential to examine the whole of this Annex in order to be sure of meeting all the relevant essential health and safety requirements. When machinery or a related product is being designed, the requirements of the first chapter and the requirements of one or more of the other chapters shall be taken into account, depending on the results of the risk assessment carried out in accordance with point 1 of these General Principles. Essential health and safety requirements for the protection of the environment are applicable only to the machinery or related products referred to in section 2.4.\n\n5. These general principles shall apply to the risk assessment carried out by the manufacturer of partly completed machinery.",
        "notes": "A heading of Annex III, kept so the clauses beneath it stand as the Regulation files them. It is not assessed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, Part B] General principles&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[Annex III, Part B] General principles</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-003",
      "type": "ESR",
      "parent": "ESR-002",
      "order": 0,
      "attributes": {
        "reference": "Annex III, chapter 1",
        "title": "Essential health and safety requirements",
        "notes": "A heading of Annex III, kept so the clauses beneath it stand as the Regulation files them. It is not assessed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, chapter 1] Essential health and safety requirements&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, chapter 1] Essential</tspan><tspan x=\"180\" y=\"92\">health and safety requirements</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-004",
      "type": "ESR",
      "parent": "ESR-003",
      "order": 0,
      "attributes": {
        "reference": "Annex III, section 1.2",
        "title": "Control systems",
        "notes": "A heading of Annex III, kept so the clauses beneath it stand as the Regulation files them. It is not assessed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.2] Control systems&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.2] Control</tspan><tspan x=\"180\" y=\"92\">systems</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-005",
      "type": "ESR",
      "parent": "ESR-004",
      "order": 0,
      "attributes": {
        "reference": "Annex III, section 1.2.4",
        "title": "Stopping",
        "notes": "A heading of Annex III, kept so the clauses beneath it stand as the Regulation files them. It is not assessed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.2.4] Stopping&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[Annex III, section 1.2.4] Stopping</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-006",
      "type": "ESR",
      "parent": "ESR-005",
      "order": 0,
      "attributes": {
        "reference": "Annex III, section 1.2.4.3",
        "title": "Emergency stop",
        "requirement": "The machinery or related product shall be fitted with one or more emergency stop devices to enable actual or impending danger to be averted.\n\nThe following exceptions apply:\n\n(a) the machinery or related product in which an emergency stop device would not lessen the risk, either because it would not reduce the stopping time or because it would not enable the special measures required to deal with the risk to be taken;\n\n(b) portable hand-held or hand-guided machinery or related products.\n\nThe device shall:\n\n(a) have clearly identifiable, clearly visible and quickly accessible control devices;\n\n(b) stop the hazardous process as quickly as possible, without creating additional risks;\n\n(c) where necessary, trigger or permit the triggering of certain safeguard movements.\n\nOnce active operation of the emergency stop device has ceased following a stop command, that command shall be sustained by engagement of the emergency stop device until that engagement is specifically overridden; it shall not be possible to engage the device without triggering a stop command; it shall be possible to disengage the device only by an appropriate operation, and disengaging the device shall not restart the machinery or related product but only permit restarting.\n\nThe emergency stop function shall be available and operational at all times, regardless of the operating mode.\n\nEmergency stop devices shall be a backup to other safeguarding measures and not a substitute for them.",
        "guidanceSource": "Guide to application of the Machinery Regulation",
        "guidanceSection": "1.2.4.3",
        "guidance": "The guide treats the emergency stop as a complementary measure that never replaces safeguarding, and asks that every operating position occupied while the machine can move has one within reach.",
        "applicable": "Yes",
        "rationale": "The machine has an operating position occupied while the drives can move, and none of the exemptions applies: it is neither portable hand-held nor hand-guided machinery, and stopping is not made more hazardous by an emergency stop.\nA mushroom-head device is fitted at the operating position and realised by the Emergency Stop safety function.",
        "notes": "Text of the requirement as the Official Journal has it, taken from the catalogue. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.2.4.3] Emergency stop&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.2.4.3] Emergency</tspan><tspan x=\"180\" y=\"92\">stop</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-007",
      "type": "ESR",
      "parent": "ESR-003",
      "order": 1,
      "attributes": {
        "reference": "Annex III, section 1.3",
        "title": "Protection against mechanical risks",
        "notes": "A heading of Annex III, kept so the clauses beneath it stand as the Regulation files them. It is not assessed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.3] Protection against mechanical risks&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.3] Protection</tspan><tspan x=\"180\" y=\"92\">against mechanical risks</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-008",
      "type": "ESR",
      "parent": "ESR-007",
      "order": 0,
      "attributes": {
        "reference": "Annex III, section 1.3.7",
        "title": "Risks related to moving parts",
        "requirement": "The moving parts of the machinery or related product shall be designed and constructed in such a way as to prevent risks of contact which could lead to accidents or shall, where risks persist, be fitted with guards or protective devices.\n\nAll necessary steps shall be taken to prevent accidental blockage of moving parts. In cases where, despite the precautions taken, a blockage is likely to occur, the necessary specific protective devices and tools shall, when appropriate, be provided to enable the equipment to be safely unblocked.\n\nThe instructions for use and, where possible, a sign on the machinery or related product shall identify these specific protective devices and how they are to be used.\n\nThe prevention of risks of contact leading to hazardous situations and the psychological stress that may be caused by the interaction with the machinery shall be adapted to:\n\n(a) human-machine coexistence in a shared space without direct collaboration;\n\n(b) human-machine interaction.",
        "guidanceSource": "Guide to application of the Machinery Regulation",
        "guidanceSection": "1.3.7",
        "guidance": "The guide reads this requirement together with the guard requirements. Where contact cannot be prevented by design, the choice between a fixed guard and an interlocked one follows how often access is needed.",
        "applicable": "Yes",
        "rationale": "The drive unit carries rotating and translating parts in the product path, and the path must stay reachable for jam clearing, so contact cannot be prevented by design alone. The residual risk is taken by guarding, which is why 1.4.2 applies below.",
        "notes": "Text of the requirement as the Official Journal has it, taken from the catalogue. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.3.7] Risks related to moving parts&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.3.7] Risks</tspan><tspan x=\"180\" y=\"92\">related to moving parts</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-009",
      "type": "ESR",
      "parent": "ESR-003",
      "order": 2,
      "attributes": {
        "reference": "Annex III, section 1.4",
        "title": "Required characteristics of guards and protective devices",
        "notes": "A heading of Annex III, kept so the clauses beneath it stand as the Regulation files them. It is not assessed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.4] Required characteristics of guards and protective devices&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"68\">[Annex III, section 1.4] Required</tspan><tspan x=\"180\" y=\"84\">characteristics of guards and</tspan><tspan x=\"180\" y=\"100\">protective devices</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-010",
      "type": "ESR",
      "parent": "ESR-009",
      "order": 0,
      "attributes": {
        "reference": "Annex III, section 1.4.2",
        "title": "Special requirements for guards",
        "guidanceSource": "Guide to application of the Machinery Regulation",
        "guidanceSection": "1.4.2",
        "guidance": "The guide expects fixed guards to need a tool to remove and interlocked guards to stop the hazardous function before access is possible.",
        "applicable": "Yes",
        "rationale": "Guarding is the measure chosen for 1.3.7, so the guard requirements bind. The fixed panels are assessed under 1.4.2.1 and the access door under 1.4.2.2.",
        "notes": "Text of the requirement as the Official Journal has it, taken from the catalogue. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.4.2] Special requirements for guards&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.4.2] Special</tspan><tspan x=\"180\" y=\"92\">requirements for guards</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-011",
      "type": "ESR",
      "parent": "ESR-010",
      "order": 0,
      "attributes": {
        "reference": "Annex III, section 1.4.2.1",
        "title": "Fixed guards",
        "requirement": "Fixed guards shall be fixed by systems that can be opened or removed only with tools.\n\nTheir fixing systems shall remain attached to the guards or to the machinery or related product when the guards are removed.\n\nWhere possible, guards shall be incapable of remaining in place without their fixings.",
        "guidanceSource": "Guide to application of the Machinery Regulation",
        "guidanceSection": "1.4.2.1",
        "guidance": "The guide reads the fastening requirement as captive fasteners, so a guard cannot be put back with fasteners missing.",
        "applicable": "Yes",
        "rationale": "The panels enclosing the drive area are fixed guards. Their fasteners stay attached to the guard when it is removed, and a tool is needed to remove them.",
        "notes": "Text of the requirement as the Official Journal has it, taken from the catalogue. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.4.2.1] Fixed guards&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.4.2.1] Fixed</tspan><tspan x=\"180\" y=\"92\">guards</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-012",
      "type": "ESR",
      "parent": "ESR-010",
      "order": 1,
      "attributes": {
        "reference": "Annex III, section 1.4.2.2",
        "title": "Interlocking movable guards",
        "requirement": "Interlocking movable guards shall:\n\n(a) as far as possible remain attached to the machinery or related product when open;\n\n(b) be designed and constructed in such a way that they can be adjusted only by means of an intentional action.\n\nInterlocking movable guards shall be associated with an interlocking device that:\n\n(a) prevents the start of hazardous machinery or related product functions until those guards are closed; and\n\n(b) gives a stop command whenever those guards are no longer closed.\n\nWhere it is possible for an operator to reach the danger zone before the risk due to the hazardous machinery or related product functions has ceased, movable guards shall be associated with a guard locking device in addition to an interlocking device that:\n\n(a) prevents the start of hazardous machinery or related product functions until the guard is closed and locked; and\n\n(b) keeps the guard closed and locked until the risk of injury from the hazardous machinery or related product functions has ceased.\n\nInterlocking movable guards shall be designed in such a way that the absence or failure of one of their components prevents starting or stops the hazardous machinery or related product functions.",
        "guidanceSource": "Guide to application of the Machinery Regulation",
        "guidanceSection": "1.4.2.2",
        "guidance": "The guide asks for guard locking wherever the hazardous function does not stop before access is possible.",
        "applicable": "Yes",
        "rationale": "The access door is an interlocking movable guard with guard locking, since the drive runs on after a stop command. It is realised by the Door Interlock safety function.",
        "notes": "Text of the requirement as the Official Journal has it, taken from the catalogue. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.4.2.2] Interlocking movable guards&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.4.2.2]</tspan><tspan x=\"180\" y=\"92\">Interlocking movable guards</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-013",
      "type": "ESR",
      "parent": "ESR-003",
      "order": 3,
      "attributes": {
        "reference": "Annex III, section 1.5",
        "title": "Risks due to other causes",
        "notes": "A heading of Annex III, kept so the clauses beneath it stand as the Regulation files them. It is not assessed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.5] Risks due to other causes&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.5] Risks due to</tspan><tspan x=\"180\" y=\"92\">other causes</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-014",
      "type": "ESR",
      "parent": "ESR-013",
      "order": 0,
      "attributes": {
        "reference": "Annex III, section 1.5.1",
        "title": "Electricity supply",
        "requirement": "Where machinery or related products have an electricity supply, they shall be designed, constructed and equipped in such a way that all hazards of an electrical nature are or can be prevented.\n\nThe safety objectives set out in Directive 2014/35/EU shall apply to machinery or related products. However, the obligations concerning conformity assessment and the placing on the market or putting into service of machinery or related products with regard to electrical risks are governed solely by this Regulation.",
        "guidanceSource": "Guide to application of the Machinery Regulation",
        "guidanceSection": "1.5.1",
        "guidance": "The guide points to the electrical equipment standard as the usual way of meeting this requirement.",
        "applicable": "Yes",
        "rationale": "The machine is supplied with mains electricity and its cabinet holds terminals that stay live when the main switch is off, so the electrical hazards are present and this requirement is assessed in full.",
        "notes": "Text of the requirement as the Official Journal has it, taken from the catalogue. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.5.1] Electricity supply&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.5.1] Electricity</tspan><tspan x=\"180\" y=\"92\">supply</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-015",
      "type": "ESR",
      "parent": "ESR-013",
      "order": 1,
      "attributes": {
        "reference": "Annex III, section 1.5.5",
        "title": "Extreme temperatures",
        "requirement": "Steps shall be taken to eliminate any risk of injury arising from contact with or proximity to machinery or related product parts or materials at high or very low temperatures.\n\nThe necessary steps shall also be taken to avoid or protect against the risk of hot or very cold material being ejected.",
        "guidanceSource": "Guide to application of the Machinery Regulation",
        "guidanceSection": "1.5.5",
        "guidance": "The guide reads this as covering surfaces a person can touch in intended use and foreseeable misuse, cleaning included.",
        "applicable": "Yes",
        "rationale": "The surfaces of the drive stay hot after a run and are reached when the machine is cleaned. Contact cannot be prevented by design, so the hazard is marked and the instructions give a cooling time.",
        "notes": "Text of the requirement as the Official Journal has it, taken from the catalogue. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.5.5] Extreme temperatures&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.5.5] Extreme</tspan><tspan x=\"180\" y=\"92\">temperatures</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-016",
      "type": "ESR",
      "parent": "ESR-013",
      "order": 2,
      "attributes": {
        "reference": "Annex III, section 1.5.12",
        "title": "Laser radiation",
        "requirement": "Where laser equipment is used, the following shall be taken into account:\n\n(a) laser equipment on machinery or related products shall be designed and constructed in such a way as to prevent any accidental radiation;\n\n(b) laser equipment on machinery or related products shall be protected in such a way that effective radiation, radiation produced by reflection or diffusion and secondary radiation do not damage health;\n\n(c) optical equipment for the observation or adjustment of laser equipment on machinery or related products shall be such that no health risk is created by laser radiation.",
        "guidanceSource": "Guide to application of the Machinery Regulation",
        "guidanceSection": "1.5.12",
        "guidance": "Not consulted, since the requirement does not apply.",
        "applicable": "No",
        "rationale": "The machine carries no laser equipment: no laser is used for sensing, marking, alignment or any other function, and none is foreseen for the configurations covered by this assessment. Nothing in the machine can emit laser radiation, so the requirement has no subject here.\nIf a laser sensor is ever fitted, this verdict is reopened.",
        "notes": "Text of the requirement as the Official Journal has it, taken from the catalogue. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.5.12] Laser radiation&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.5.12] Laser</tspan><tspan x=\"180\" y=\"92\">radiation</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-017",
      "type": "ESR",
      "parent": "ESR-003",
      "order": 4,
      "attributes": {
        "reference": "Annex III, section 1.6",
        "title": "Maintenance",
        "notes": "A heading of Annex III, kept so the clauses beneath it stand as the Regulation files them. It is not assessed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.6] Maintenance&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[Annex III, section 1.6] Maintenance</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-018",
      "type": "ESR",
      "parent": "ESR-017",
      "order": 0,
      "attributes": {
        "reference": "Annex III, section 1.6.3",
        "title": "Isolation of energy sources",
        "requirement": "Machinery or related products shall be fitted with means to isolate it from all energy sources. Such isolators shall be clearly identified. They shall be capable of being locked if reconnection could endanger persons. Isolators shall also be capable of being locked where an operator is unable, from any of the points to which he or she has access, to check that the energy is still cut off.\n\nIn the case of machinery or related products capable of being plugged into an electricity supply, removal of the plug is sufficient, if the operator can check from any of the points to which he or she has access that the plug remains removed.\n\nAfter the energy is cut off, it shall be possible to dissipate normally any energy remaining or stored in the circuits of the machinery or related product without risk to persons.\n\nAs an exception to the requirement laid down in the previous paragraphs, certain circuits may remain connected to their energy sources in order, for example, to hold parts, to protect information, to light interiors, etc. In this case, special steps shall be taken to ensure operator safety.",
        "guidanceSource": "Guide to application of the Machinery Regulation",
        "guidanceSection": "1.6.3",
        "guidance": "The guide asks for the isolating device to be lockable where reconnection could endanger, and for stored energy to be dissipated or retained safely.",
        "applicable": "Yes",
        "rationale": "Maintenance and cleaning are carried out inside the guarding, where reconnection would endanger the person working there, so a lockable isolating device is required. The drive also stores energy after the supply is removed, which the isolation procedure has to account for.",
        "notes": "Text of the requirement as the Official Journal has it, taken from the catalogue. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex III, section 1.6.3] Isolation of energy sources&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex III, section 1.6.3] Isolation</tspan><tspan x=\"180\" y=\"92\">of energy sources</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "LEG-002",
      "type": "LEG",
      "parent": "F-2",
      "order": 1,
      "attributes": {
        "reference": "Directive 2014/30/EU",
        "title": "Electromagnetic Compatibility Directive (EMCD)",
        "link": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02014L0030-20260530",
        "applicable": "Yes",
        "rationale": "The machine carries electrical equipment that can generate and is susceptible to electromagnetic disturbance, so the Directive applies alongside the Machinery Regulation.\nThe fixed installation exclusion does not apply: the machine is placed on the market as a finished product.\nOpen: whether the drive supplier’s declaration covers the installed configuration, or only the drive as a component.",
        "notes": "The drive supplier is asked for the declaration covering the installed configuration.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Directive 2014/30/EU] Electromagnetic Compatibility Directive (EMCD)&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Directive 2014/30/EU] Electromagnetic</tspan><tspan x=\"180\" y=\"92\">Compatibility Directive (EMCD)</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-019",
      "type": "ESR",
      "parent": "LEG-002",
      "order": 0,
      "attributes": {
        "reference": "Annex I, point 1(a)",
        "title": "General requirements",
        "requirement": "(a) the electromagnetic disturbance generated does not exceed the level above which radio and telecommunications equipment or other equipment cannot operate as intended;",
        "applicable": "Yes",
        "rationale": "The machine carries variable-speed drives and switching control gear, which are sources of conducted and radiated disturbance, so the emission requirement applies to the machine as placed on the market.",
        "guidanceSource": "Guide for the EMC Directive",
        "guidanceSection": "Section 1(a)",
        "guidance": "The guide asks the manufacturer to consider the emission of the assembled machine, not only of its components.",
        "notes": "Text of the requirement as the Official Journal has it. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex I, point 1(a)] General requirements&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex I, point 1(a)] General</tspan><tspan x=\"180\" y=\"92\">requirements</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ESR-020",
      "type": "ESR",
      "parent": "LEG-002",
      "order": 1,
      "attributes": {
        "reference": "Annex I, point 1(b)",
        "title": "General requirements",
        "requirement": "(b) it has a level of immunity to the electromagnetic disturbance to be expected in its intended use which allows it to operate without unacceptable degradation of its intended use.",
        "rationale": "The safety-related control system has to keep working in the disturbance of an industrial installation, so the verdict turns on what unacceptable degradation means for the safety functions rather than on whether the requirement is met in general.\nLeft unassessed until the immunity test report is in: the open question is whether a degradation that trips the machine to a safe state counts as acceptable here.",
        "guidanceSource": "Guide for the EMC Directive",
        "guidanceSection": "Section 1(b)",
        "guidance": "The guide leaves what counts as unacceptable degradation to the intended use, which for a safety function is what this project has to decide.",
        "notes": "Text of the requirement as the Official Journal has it. The applicability verdict is this project's own.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex I, point 1(b)] General requirements&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[Annex I, point 1(b)] General</tspan><tspan x=\"180\" y=\"92\">requirements</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "CAS-001",
      "type": "CAS",
      "parent": "F-3",
      "order": 0,
      "attributes": {
        "reference": "Annex VI",
        "title": "Internal Control",
        "description": "Assessed by the manufacturer, without a notified body.",
        "notes": "The technical file is kept by the manufacturer for ten years after the last unit is placed on the market.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex VI] Internal Control&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[Annex VI] Internal Control</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "CAS-002",
      "type": "CAS",
      "parent": "F-3",
      "order": 1,
      "attributes": {
        "reference": "Annex VII",
        "title": "EU Type-Examination",
        "description": "Assessed by a notified body for the safety component.",
        "notes": "Applies to the safety controller as a safety component, not to the machine as a whole.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[Annex VII] EU Type-Examination&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[Annex VII] EU Type-Examination</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "NTB-001",
      "type": "NTB",
      "parent": "CAS-002",
      "order": 0,
      "attributes": {
        "title": "Notified Body",
        "notes": "Placeholder. No real body is named in this example.",
        "reference": "NB 0000",
        "address": "No address. A placeholder body.",
        "website": "https://example.org/notified-body",
        "legislation": "(EU) 2023/1230",
        "memberState": "None, a placeholder",
        "register": "https://webgate.ec.europa.eu/single-market-compliance-space/notified-bodies",
        "procedures": "EU type-examination, Annex VII. Placeholder.",
        "products": "Safety components, logic units to ensure safety functions. Placeholder.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[NB 0000] Notified Body&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[NB 0000] Notified Body</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HST-001",
      "type": "HST",
      "parent": "F-4",
      "order": 0,
      "attributes": {
        "reference": "EN ISO 12100",
        "title": "Safety of machinery — General principles for design",
        "applicable": "Yes",
        "rationale": "Type A standard. The framework for the risk assessment.",
        "link": "https://www.iso.org/standard/51528.html",
        "notes": "Type A standard. Its edition is checked against the list of harmonised standards at each revision.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[EN ISO 12100] Safety of machinery — General principles for design&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[EN ISO 12100] Safety of machinery —</tspan><tspan x=\"180\" y=\"92\">General principles for design</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HSR-001",
      "type": "HSR",
      "parent": "HST-001",
      "order": 0,
      "attributes": {
        "reference": "5.4",
        "title": "Risk Estimation",
        "applicable": "Yes",
        "rationale": "How severity, exposure and avoidance combine into a risk.",
        "requirement": "Concerns how the risk of each hazardous situation is estimated from the severity of harm and the probability of its occurrence.",
        "guidanceSource": "Manufacturer's own reading",
        "guidanceSection": "5.4",
        "guidance": "Read as requiring the probability to be estimated from exposure, the occurrence of a hazardous event and the possibility of avoiding harm.",
        "notes": "The clause is not quoted. What it concerns is said in this project's own words, and the standard is read for its text.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[5.4] Risk Estimation&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[5.4] Risk Estimation</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HSR-002",
      "type": "HSR",
      "parent": "HST-001",
      "order": 1,
      "attributes": {
        "reference": "6.2",
        "title": "Inherently Safe Design",
        "applicable": "Yes",
        "rationale": "Measures that remove a hazard by design rather than by guarding.",
        "requirement": "Concerns the measures that remove a hazard or reduce its risk by the design of the machine itself, before any guarding.",
        "guidanceSource": "Manufacturer's own reading",
        "guidanceSection": "6.2",
        "guidance": "Read as the first of the three steps, to be exhausted before protection is chosen.",
        "notes": "The clause is not quoted. What it concerns is said in this project's own words, and the standard is read for its text.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[6.2] Inherently Safe Design&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[6.2] Inherently Safe Design</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HST-002",
      "type": "HST",
      "parent": "F-4",
      "order": 1,
      "attributes": {
        "reference": "EN ISO 13849-1",
        "title": "Safety-related parts of control systems",
        "applicable": "Yes",
        "rationale": "Type B standard. Applied to the safety functions.",
        "link": "https://www.iso.org/standard/73481.html",
        "notes": "Type B standard applied to the safety functions.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[EN ISO 13849-1] Safety-related parts of control systems&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[EN ISO 13849-1] Safety-related parts</tspan><tspan x=\"180\" y=\"92\">of control systems</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HSR-003",
      "type": "HSR",
      "parent": "HST-002",
      "order": 0,
      "attributes": {
        "reference": "4.5",
        "title": "Required Performance Level",
        "applicable": "Yes",
        "rationale": "How the performance level required of a function is determined.",
        "requirement": "Concerns how the performance level required of a safety function is determined from the risk it reduces.",
        "guidanceSource": "Manufacturer's own reading",
        "guidanceSection": "4.5",
        "guidance": "Read as applying the risk graph of the standard to each safety function separately.",
        "notes": "The clause is not quoted. What it concerns is said in this project's own words, and the standard is read for its text.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[4.5] Required Performance Level&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[4.5] Required Performance Level</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HSR-004",
      "type": "HSR",
      "parent": "HST-002",
      "order": 1,
      "attributes": {
        "reference": "6.2",
        "title": "Category Requirements",
        "applicable": "Yes",
        "rationale": "What the designated architecture has to achieve.",
        "requirement": "Concerns what the designated architecture of a safety-related part must achieve for each category.",
        "guidanceSource": "Manufacturer's own reading",
        "guidanceSection": "6.2",
        "guidance": "Read as binding the chosen category to its structure, its diagnostic coverage and its common cause failure measures.",
        "notes": "The clause is not quoted. What it concerns is said in this project's own words, and the standard is read for its text.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[6.2] Category Requirements&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[6.2] Category Requirements</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HST-003",
      "type": "HST",
      "parent": "F-4",
      "order": 2,
      "attributes": {
        "reference": "EN ISO 14119",
        "title": "Interlocking devices associated with guards",
        "applicable": "Yes",
        "rationale": "Type B standard. Applied to the guard interlock.",
        "link": "https://www.iso.org/standard/45291.html",
        "notes": "Type B standard applied to the guard interlock.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[EN ISO 14119] Interlocking devices associated with guards&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[EN ISO 14119] Interlocking devices</tspan><tspan x=\"180\" y=\"92\">associated with guards</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HSR-005",
      "type": "HSR",
      "parent": "HST-003",
      "order": 0,
      "attributes": {
        "reference": "5",
        "title": "Interlock Selection",
        "applicable": "Yes",
        "rationale": "How an interlocking device is chosen for a guard.",
        "requirement": "Concerns how an interlocking device is chosen for a guard according to the guard and the risk.",
        "guidanceSource": "Manufacturer's own reading",
        "guidanceSection": "5",
        "guidance": "Read as asking for a coded device where a simple one could be defeated with a spare actuator.",
        "notes": "The clause is not quoted. What it concerns is said in this project's own words, and the standard is read for its text.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[5] Interlock Selection&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[5] Interlock Selection</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HSR-006",
      "type": "HSR",
      "parent": "HST-003",
      "order": 1,
      "attributes": {
        "reference": "7",
        "title": "Prevention of Defeat",
        "applicable": "Yes",
        "rationale": "How defeat with a spare actuator is prevented.",
        "requirement": "Concerns how defeating an interlocking device in a reasonably foreseeable manner is prevented.",
        "guidanceSource": "Manufacturer's own reading",
        "guidanceSection": "7",
        "guidance": "Read as requiring the device to be fixed so that it cannot be removed or repositioned without a tool.",
        "notes": "The clause is not quoted. What it concerns is said in this project's own words, and the standard is read for its text.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[7] Prevention of Defeat&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[7] Prevention of Defeat</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HST-004",
      "type": "HST",
      "parent": "F-4",
      "order": 3,
      "attributes": {
        "reference": "EN 60204-1",
        "title": "Electrical equipment of machines",
        "applicable": "Yes",
        "rationale": "Type B standard. Applied to the electrical equipment.",
        "link": "https://www.iec.ch/homepage",
        "notes": "Type B standard applied to the electrical equipment.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[EN 60204-1] Electrical equipment of machines&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"76\">[EN 60204-1] Electrical equipment of</tspan><tspan x=\"180\" y=\"92\">machines</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HSR-007",
      "type": "HSR",
      "parent": "HST-004",
      "order": 0,
      "attributes": {
        "reference": "9.2",
        "title": "Stop Categories",
        "applicable": "Yes",
        "rationale": "The stop categories, and when each one applies.",
        "requirement": "Concerns the stop categories of the electrical equipment and when each applies.",
        "guidanceSource": "Manufacturer's own reading",
        "guidanceSection": "9.2",
        "guidance": "Read as allowing category 0 for the emergency stop of this machine, since the drives have no controlled stop requirement.",
        "notes": "The clause is not quoted. What it concerns is said in this project's own words, and the standard is read for its text.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[9.2] Stop Categories&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[9.2] Stop Categories</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HSR-008",
      "type": "HSR",
      "parent": "HST-004",
      "order": 1,
      "attributes": {
        "reference": "5.3",
        "title": "Supply Disconnecting Device",
        "applicable": "Yes",
        "rationale": "The device that isolates the electrical supply.",
        "requirement": "Concerns the device that disconnects the electrical supply of the machine.",
        "guidanceSource": "Manufacturer's own reading",
        "guidanceSection": "5.3",
        "guidance": "Read as requiring a lockable disconnecting device at the incoming supply.",
        "notes": "The clause is not quoted. What it concerns is said in this project's own words, and the standard is read for its text.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[5.3] Supply Disconnecting Device&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[5.3] Supply Disconnecting Device</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "OSP-001",
      "type": "OSP",
      "parent": "F-5",
      "order": 0,
      "attributes": {
        "title": "Other Specification",
        "applicable": "Yes",
        "rationale": "Placeholder. A specification applied to the machine that is not harmonised to the legislation, so it carries no presumption of conformity. Nothing real is named in this example.",
        "reference": "SPEC-0",
        "link": "https://example.org/other-specification",
        "notes": "Placeholder. Nothing real is named.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[SPEC-0] Other Specification&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[SPEC-0] Other Specification</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "OSR-001",
      "type": "OSR",
      "parent": "OSP-001",
      "order": 0,
      "attributes": {
        "title": "Other Requirement",
        "applicable": "Yes",
        "rationale": "Placeholder. A requirement of the specification above. It supports an essential requirement rather than covering one, because the specification it comes from is not harmonised.",
        "reference": "4.1",
        "requirement": "Concerns the behaviour of the emergency stop device in the specification's own terms.",
        "guidanceSource": "Manufacturer's own reading",
        "guidanceSection": "4.1",
        "guidance": "Read as compatible with the harmonised standard, which is the one that gives presumption of conformity.",
        "notes": "Placeholder. Nothing real is named.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[4.1] Other Requirement&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[4.1] Other Requirement</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ELM-001",
      "type": "ELM",
      "parent": "F-7",
      "order": 0,
      "attributes": {
        "title": "Machine",
        "description": "The machinery placed on the market.",
        "reference": "M-1",
        "manufacturer": "Example Machines, the manufacturer in this example",
        "model": "EX-1",
        "datasheet": "https://example.org/ex-1",
        "characteristics": "Floor standing. Three-phase supply. One operating position at the loading side. One access door on the drive side.",
        "notes": "The machinery placed on the market, as one unit.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[M-1] Machine&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[M-1] Machine</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ELM-002",
      "type": "ELM",
      "parent": "ELM-001",
      "order": 0,
      "attributes": {
        "title": "Control System",
        "description": "Controls the machine, evaluates the safety inputs and carries the operator controls.",
        "reference": "M-1.1",
        "manufacturer": "Example Machines",
        "model": "EX-1 control",
        "datasheet": "https://example.org/ex-1-control",
        "characteristics": "A programmable controller for the production programme and a separate safety controller for the safety functions.",
        "notes": "The safety-related part is the safety controller beneath.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[M-1.1] Control System&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[M-1.1] Control System</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ELM-003",
      "type": "ELM",
      "parent": "ELM-002",
      "order": 0,
      "attributes": {
        "title": "Safety Controller",
        "description": "Safety-related part of the control system.",
        "reference": "M-1.1.1",
        "manufacturer": "A safety controller supplier, not named",
        "model": "Two-channel safety logic unit",
        "datasheet": "https://example.org/safety-controller",
        "characteristics": "Two channels with cross monitoring. Safe outputs for the drive enable. Rated by its supplier to the performance level claimed.",
        "notes": "Type-examined as a safety component.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[M-1.1.1] Safety Controller&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[M-1.1.1] Safety Controller</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ELM-004",
      "type": "ELM",
      "parent": "ELM-002",
      "order": 1,
      "attributes": {
        "title": "Emergency Stop Device",
        "description": "Mushroom-head device at the operating position.",
        "reference": "M-1.1.2",
        "manufacturer": "A control gear supplier, not named",
        "model": "Mushroom-head pushbutton, latching",
        "datasheet": "https://example.org/emergency-stop-device",
        "characteristics": "Red on yellow. Latches when pressed and is released by turning. Two normally closed contacts.",
        "notes": "One device, at the operating position.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[M-1.1.2] Emergency Stop Device&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[M-1.1.2] Emergency Stop Device</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HAZ-003",
      "type": "HAZ",
      "parent": "ELM-002",
      "order": 2,
      "attributes": {
        "title": "Unexpected Start-up",
        "description": "Mechanical hazard. The machine starts while someone is inside the guarding.",
        "reference": "H-3",
        "eliminated": "No",
        "rationale": "A start while someone is inside the guarding is prevented by the interlock and the emergency stop, not eliminated.",
        "measures": "",
        "notes": "Recorded from the hazard identification of the example. The measures field is the record the software keeps of what was related as eliminating the hazard when Eliminated was set, and nothing eliminates this one.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[H-3] Unexpected Start-up&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[H-3] Unexpected Start-up</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ELM-009",
      "type": "ELM",
      "parent": "ELM-002",
      "order": 3,
      "attributes": {
        "reference": "M-1.1.3",
        "title": "Operator Controls",
        "description": "The pushbuttons and the display at the operating position, run on 24 volts.",
        "manufacturer": "Example Machines",
        "model": "EX-1 operator panel",
        "datasheet": "https://example.org/ex-1-operator-panel",
        "characteristics": "Extra-low voltage throughout. No part at the operating position carries supply voltage.",
        "notes": "The one place the example applies an inherently safe design measure.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[M-1.1.3] Operator Controls&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[M-1.1.3] Operator Controls</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HAZ-007",
      "type": "HAZ",
      "parent": "ELM-009",
      "order": 0,
      "attributes": {
        "reference": "H-7",
        "title": "Live Parts at the Controls",
        "description": "Electrical hazard. Parts at supply voltage within reach at the operating position, as there would be with controls at mains voltage.",
        "measures": "PRM-007; PRM-008",
        "eliminated": "Yes",
        "rationale": "Eliminated by design. The controls run on 24 volts, so nothing at the operating position can give a shock, whatever fails. This is what makes the measure inherent rather than protective.",
        "notes": "The protected supply was first related as eliminating this hazard and unrelated when it was seen to be protection, so the record still names it and the hazard carries a message to revisit. It is left so on purpose, to show the messages.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[H-7] Live Parts at the Controls&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[H-7] Live Parts at the Controls</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>",
        "measuresDigest": "PRM-007 cf18dc1e; PRM-008 56ec4ce9"
      }
    },
    {
      "id": "ELM-005",
      "type": "ELM",
      "parent": "ELM-001",
      "order": 1,
      "attributes": {
        "title": "Drive Unit",
        "description": "Motor and gearbox driving the moving parts.",
        "reference": "M-1.2",
        "manufacturer": "A drive supplier, not named",
        "model": "Geared motor with variable-speed drive",
        "datasheet": "https://example.org/drive-unit",
        "characteristics": "Rotating and translating parts in the product path. Runs on after a stop command until standstill. Surfaces stay hot after a run.",
        "notes": "Every mechanical and thermal hazard of the machine sits here.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[M-1.2] Drive Unit&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[M-1.2] Drive Unit</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HAZ-001",
      "type": "HAZ",
      "parent": "ELM-005",
      "order": 0,
      "attributes": {
        "title": "Moving objects / parts",
        "description": "Mechanical hazard. Rotating and translating parts in the drive area.",
        "reference": "1.1",
        "eliminated": "No",
        "rationale": "The moving parts are needed for the function of the machine and cannot be designed out, so the hazard is guarded rather than eliminated.",
        "measures": "",
        "notes": "Recorded from the hazard identification of the example. The measures field is the record the software keeps of what was related as eliminating the hazard when Eliminated was set, and nothing eliminates this one.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[1.1] Moving objects / parts&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[1.1] Moving objects / parts</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HAZ-002",
      "type": "HAZ",
      "parent": "ELM-005",
      "order": 1,
      "attributes": {
        "title": "Stored energy release",
        "description": "Mechanical hazard. Energy held in the drive after the supply is removed.",
        "reference": "2.3",
        "eliminated": "No",
        "rationale": "The drive stores energy after the supply is removed. It is retained safely and released by the isolation procedure rather than eliminated.",
        "measures": "",
        "notes": "Recorded from the hazard identification of the example. The measures field is the record the software keeps of what was related as eliminating the hazard when Eliminated was set, and nothing eliminates this one.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[2.3] Stored energy release&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[2.3] Stored energy release</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HAZ-006",
      "type": "HAZ",
      "parent": "ELM-005",
      "order": 2,
      "attributes": {
        "title": "Hot objects",
        "description": "Thermal hazard. Surfaces of the drive that stay hot after a run.",
        "reference": "2.4",
        "eliminated": "No",
        "rationale": "The surfaces heat by the nature of the drive and cannot be kept cool by design, so the hazard is marked and covered by the cleaning procedure.",
        "measures": "",
        "notes": "Recorded from the hazard identification of the example. The measures field is the record the software keeps of what was related as eliminating the hazard when Eliminated was set, and nothing eliminates this one.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[2.4] Hot objects&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[2.4] Hot objects</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ELM-006",
      "type": "ELM",
      "parent": "ELM-001",
      "order": 2,
      "attributes": {
        "title": "Guarding",
        "description": "Fixed panels enclosing the drive area, with one access door.",
        "reference": "M-1.3",
        "manufacturer": "Example Machines",
        "model": "EX-1 guarding",
        "datasheet": "https://example.org/ex-1-guarding",
        "characteristics": "Fixed panels held by captive fasteners. One access door with a coded interlock and guard locking.",
        "notes": "The guards this project assesses the guard requirements against.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[M-1.3] Guarding&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[M-1.3] Guarding</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ELM-007",
      "type": "ELM",
      "parent": "ELM-006",
      "order": 0,
      "attributes": {
        "title": "Interlock Switch",
        "description": "Coded interlocking device on the guard door.",
        "reference": "M-1.3.1",
        "manufacturer": "An interlock supplier, not named",
        "model": "Coded interlocking device with guard locking",
        "datasheet": "https://example.org/interlock-switch",
        "characteristics": "Two channels. Coded actuator. Locking held until standstill is signalled.",
        "notes": "Fixed so that it cannot be removed without a tool.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[M-1.3.1] Interlock Switch&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[M-1.3.1] Interlock Switch</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ELM-008",
      "type": "ELM",
      "parent": "ELM-001",
      "order": 3,
      "attributes": {
        "title": "Electrical Cabinet",
        "description": "Houses the supply, the drives and the control gear.",
        "reference": "M-1.4",
        "manufacturer": "Example Machines",
        "model": "EX-1 cabinet",
        "datasheet": "https://example.org/ex-1-cabinet",
        "characteristics": "Houses the supply disconnecting device, the drives and the control gear. Incoming terminals stay live when the main switch is off.",
        "notes": "Opened by the technician only, with the supply isolated.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[M-1.4] Electrical Cabinet&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[M-1.4] Electrical Cabinet</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HAZ-004",
      "type": "HAZ",
      "parent": "ELM-008",
      "order": 0,
      "attributes": {
        "title": "Electrocution / shock",
        "description": "Electrical hazard. Terminals that stay live when the main switch is off.",
        "reference": "11.1",
        "eliminated": "No",
        "rationale": "The incoming terminals stay live by the nature of the supply. Access is controlled by the isolation procedure.",
        "measures": "",
        "notes": "Recorded from the hazard identification of the example. The measures field is the record the software keeps of what was related as eliminating the hazard when Eliminated was set, and nothing eliminates this one.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[11.1] Electrocution / shock&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[11.1] Electrocution / shock</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "HAZ-005",
      "type": "HAZ",
      "parent": "ELM-008",
      "order": 1,
      "attributes": {
        "title": "Short Circuit",
        "description": "Electrical hazard. A fault current in the electrical equipment.",
        "reference": "H-5",
        "eliminated": "No",
        "rationale": "A fault current cannot be ruled out by design. The supply is protected so that a fault is interrupted, which is protection, since a protective device can fail, and not elimination.",
        "measures": "",
        "notes": "Recorded from the hazard identification of the example. The measures field is the record the software keeps of what was related as eliminating the hazard when Eliminated was set, and nothing eliminates this one.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[H-5] Short Circuit&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[H-5] Short Circuit</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ACT-001",
      "type": "ACT",
      "parent": "F-8",
      "order": 0,
      "attributes": {
        "title": "Operator",
        "description": "Runs the machine and clears jams.",
        "reference": "P-1",
        "abilities": "Assumed able to see and hear the machine, to reach every control at the operating position and to lift the material loaded.",
        "restrictions": "Nobody under the age the site sets for machine work, and nobody without the induction.",
        "training": "Trained on the loading procedure and on clearing a jam with the machine stopped.",
        "competence": "Assumed able to run the production programme, to recognise a jam and to stop the machine before reaching in.",
        "familiarity": "Assumed to know this machine daily, and its hazards from the induction.",
        "notes": "The person most often at the machine.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[P-1] Operator&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[P-1] Operator</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ACT-002",
      "type": "ACT",
      "parent": "F-8",
      "order": 1,
      "attributes": {
        "title": "Maintenance Technician",
        "description": "Services the machine with the guards open.",
        "reference": "P-2",
        "abilities": "Assumed able to work inside the guarding, in the cabinet and on the drive, with the tools of the trade.",
        "restrictions": "Nobody who is not qualified for work on electrical equipment.",
        "training": "Trained on the isolation procedure and on the guard interlock.",
        "competence": "Assumed able to isolate the machine, to verify isolation and to replace the parts listed in the maintenance schedule.",
        "familiarity": "Assumed to know machines of this kind well, and this one from its documentation.",
        "notes": "Works with the guards open, which is why isolation matters most to this role.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[P-2] Maintenance Technician&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[P-2] Maintenance Technician</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "ACT-003",
      "type": "ACT",
      "parent": "F-8",
      "order": 2,
      "attributes": {
        "title": "Cleaner",
        "description": "Cleans the machine after a production run.",
        "reference": "P-3",
        "abilities": "Assumed able to reach the product path with the cleaning tools and to read the warning marking.",
        "restrictions": "Nobody without the induction on the hot surfaces.",
        "training": "Trained on cleaning after a run, with the machine stopped and cooled.",
        "competence": "Assumed able to clean the product path without tools that reach into the drive.",
        "familiarity": "Assumed to know this machine from the induction, not from daily use.",
        "notes": "Works close to the drive after a run, when it is still hot.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[P-3] Cleaner&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[P-3] Cleaner</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PHS-001",
      "type": "PHS",
      "parent": "F-9",
      "order": 0,
      "attributes": {
        "title": "Installation",
        "description": "The machine is put in place and connected.",
        "reference": "4",
        "notes": "Carried out by the manufacturer's technicians. Not assessed further in this example.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[4] Installation&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[4] Installation</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PHS-002",
      "type": "PHS",
      "parent": "F-9",
      "order": 1,
      "attributes": {
        "title": "Operation",
        "description": "The machine runs the production programme.",
        "reference": "7",
        "notes": "The phase the operator works in.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[7] Operation&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[7] Operation</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "TSK-001",
      "type": "TSK",
      "parent": "PHS-002",
      "order": 0,
      "attributes": {
        "title": "Load Material",
        "description": "Material is fed into the machine.",
        "reference": "T-1",
        "location": "The loading side, outside the guarding.",
        "frequency": "Every cycle.",
        "tools": "None. The material is placed by hand.",
        "misuse": "Loading while the machine runs, to save a cycle.",
        "notes": "Outside the guarding, so no scenario is recorded for it.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[T-1] Load Material&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[T-1] Load Material</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "TSK-002",
      "type": "TSK",
      "parent": "PHS-002",
      "order": 1,
      "attributes": {
        "title": "Clear Jam",
        "description": "A blockage in the product path is freed by hand.",
        "reference": "T-2",
        "location": "The product path inside the guarding, through the access door.",
        "frequency": "A few times a shift.",
        "tools": "A hooked rod kept at the machine.",
        "misuse": "Reaching in through the door as soon as it unlocks, before the drive has stopped.",
        "notes": "The task the guard interlock exists for.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[T-2] Clear Jam&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[T-2] Clear Jam</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PHS-003",
      "type": "PHS",
      "parent": "F-9",
      "order": 2,
      "attributes": {
        "title": "Maintenance",
        "description": "Planned service and repair.",
        "reference": "10",
        "notes": "The phase with the guards open.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[10] Maintenance&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[10] Maintenance</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "TSK-003",
      "type": "TSK",
      "parent": "PHS-003",
      "order": 0,
      "attributes": {
        "title": "Replace Part",
        "description": "A worn part is exchanged inside the guarding.",
        "reference": "T-3",
        "location": "Inside the guarding and inside the cabinet.",
        "frequency": "Monthly, by the maintenance schedule.",
        "tools": "The tools of the trade, and the lock for the isolating device.",
        "misuse": "Working with the supply connected to test a part under power.",
        "notes": "Isolation before the work is the procedure this task rests on.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[T-3] Replace Part&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[T-3] Replace Part</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "TSK-004",
      "type": "TSK",
      "parent": "PHS-003",
      "order": 1,
      "attributes": {
        "title": "Clean Machine",
        "description": "Residue is removed from the product path.",
        "reference": "T-4",
        "location": "The product path, reached through the access door.",
        "frequency": "After every production run.",
        "tools": "Brush and scraper. Nothing that reaches into the drive.",
        "misuse": "Cleaning straight after the run, before the drive has cooled.",
        "notes": "The task the warning marking is placed for.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[T-4] Clean Machine&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[T-4] Clean Machine</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PHS-004",
      "type": "PHS",
      "parent": "F-9",
      "order": 3,
      "attributes": {
        "title": "Dismantling",
        "description": "The machine is taken out of service.",
        "reference": "13",
        "notes": "Not assessed further in this example.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[13] Dismantling&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[13] Dismantling</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "SCN-001",
      "type": "SCN",
      "parent": "F-11",
      "order": 0,
      "attributes": {
        "title": "Contact with Moving Parts",
        "hazardousEvent": "Operator reaches into the drive area to clear a jam. Drive starts while the hand is in the hazard zone.",
        "consequence": "Crushing of the hand.",
        "reference": "S-1",
        "initialSeverity": "Serious",
        "initialSeverityRationale": "A hand caught between moving parts is crushed, an injury that does not heal fully.",
        "initialProbability": "Likely",
        "initialProbabilityRationale": "Jams are cleared a few times a shift, and reaching in is the quickest way.",
        "residualSeverity": "Serious",
        "residualSeverityRationale": "The harm, if the drive starts with a hand inside, is the same.",
        "residualProbability": "Remote",
        "residualProbabilityRationale": "The door is locked until standstill, so the drive cannot move while a hand is inside.",
        "measures": "PRM-001; PRM-002; PRM-003",
        "evaluation": "The residual risk is acceptable. The interlocked guard with locking removes the occurrence, and the instructions cover the rest.",
        "notes": "Rated by the risk matrix chosen in the project settings. The other methods hold values too, so the project can switch methods and see every field. The interlocked guard was revised after this rating, so the scenario shows a changed message beside the removed and added ones of HAZ-007 and SCN-004.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[S-1] Contact with Moving Parts&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[S-1] Contact with Moving Parts</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>",
        "measuresDigest": "PRM-001 ed7a43ca; PRM-002 37c2c17b; PRM-003 9ce058b1"
      }
    },
    {
      "id": "SCN-002",
      "type": "SCN",
      "parent": "F-11",
      "order": 1,
      "attributes": {
        "title": "Electric Shock",
        "hazardousEvent": "Technician works in the cabinet with the supply connected. Contact with a live part.",
        "consequence": "Electric shock.",
        "reference": "S-2",
        "initialSeverity": "Catastrophic",
        "initialSeverityRationale": "Contact with a live terminal at supply voltage can kill.",
        "initialProbability": "Unlikely",
        "initialProbabilityRationale": "The cabinet is opened monthly, and the terminals are marked.",
        "residualSeverity": "Catastrophic",
        "residualSeverityRationale": "The harm is unchanged.",
        "residualProbability": "Remote",
        "residualProbabilityRationale": "The isolation procedure and the lock make contact with a live part a deliberate act.",
        "measures": "PRM-004; PRM-008",
        "evaluation": "The residual risk is acceptable. Isolation is required before the cabinet is opened, and the incoming terminals are covered and marked.",
        "notes": "Rated by the risk matrix chosen in the project settings. The other methods hold values too, so the project can switch methods and see every field.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[S-2] Electric Shock&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[S-2] Electric Shock</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>",
        "measuresDigest": "PRM-004 8935e3b3; PRM-008 56ec4ce9"
      }
    },
    {
      "id": "SCN-003",
      "type": "SCN",
      "parent": "F-11",
      "order": 2,
      "attributes": {
        "title": "Start-up During Maintenance",
        "hazardousEvent": "Technician inside the guarding with the machine not isolated. Machine restarts.",
        "consequence": "Crushing.",
        "reference": "S-3",
        "initialSeverity": "Serious",
        "initialSeverityRationale": "A restart with a person inside the guarding crushes.",
        "initialProbability": "Likely",
        "initialProbabilityRationale": "Maintenance is done inside the guarding monthly, and a restart by another person is foreseeable.",
        "residualSeverity": "Serious",
        "residualSeverityRationale": "The harm is unchanged.",
        "residualProbability": "Remote",
        "residualProbabilityRationale": "With the supply isolated and locked, a restart is not possible.",
        "measures": "PRM-003; PRM-004",
        "evaluation": "The residual risk is acceptable. The lock is personal to the technician, and the emergency stop remains available.",
        "notes": "Rated by the risk matrix chosen in the project settings. The other methods hold values too, so the project can switch methods and see every field.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[S-3] Start-up During Maintenance&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[S-3] Start-up During Maintenance</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>",
        "measuresDigest": "PRM-003 9ce058b1; PRM-004 8935e3b3"
      }
    },
    {
      "id": "SCN-004",
      "type": "SCN",
      "parent": "F-11",
      "order": 3,
      "attributes": {
        "title": "Burn on Hot Surface",
        "hazardousEvent": "Cleaner works close to the drive after a production run. Contact with a hot surface.",
        "consequence": "Burn to the hand.",
        "reference": "S-4",
        "initialSeverity": "Minor",
        "initialSeverityRationale": "A burn to the hand from a hot surface, treatable on site.",
        "initialProbability": "Very likely",
        "initialProbabilityRationale": "Cleaning is done after every run, when the drive is hottest.",
        "residualSeverity": "Minor",
        "residualSeverityRationale": "The harm is unchanged.",
        "residualProbability": "Unlikely",
        "residualProbabilityRationale": "The marking and the cooling time in the instructions keep the hand off the surface.",
        "measures": "PRM-006",
        "evaluation": "The residual risk is acceptable. A burn is minor and the marking and the instructions make it unlikely.",
        "notes": "Rated by the risk matrix chosen in the project settings. The warning marking was related after the residual risk was rated, so this scenario carries a message to revisit. It is left so on purpose, to show the messages.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[S-4] Burn on Hot Surface&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[S-4] Burn on Hot Surface</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>",
        "measuresDigest": "PRM-006 3ff61207"
      }
    },
    {
      "id": "PRM-001",
      "type": "PRM",
      "parent": "F-12",
      "order": 0,
      "attributes": {
        "title": "Fixed Guard",
        "description": "Panels that enclose the drive area.",
        "reference": "PM-1",
        "step": "2. Protection",
        "kind": "Fixed guard",
        "notes": "Removable only with a tool, fasteners captive.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[PM-1] Fixed Guard&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[PM-1] Fixed Guard</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PRM-002",
      "type": "PRM",
      "parent": "F-12",
      "order": 1,
      "attributes": {
        "title": "Interlocked Guard",
        "description": "Access door with a coded interlock and guard locking.",
        "reference": "PM-2",
        "step": "2. Protection",
        "kind": "Interlocked guard with guard locking",
        "notes": "Realised by the Door Interlock safety function. Revised after the residual risk of SCN-001 was rated, so that scenario carries a changed message until it is reviewed.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[PM-2] Interlocked Guard&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[PM-2] Interlocked Guard</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PRM-003",
      "type": "PRM",
      "parent": "F-12",
      "order": 2,
      "attributes": {
        "title": "Emergency Stop",
        "description": "Device that stops the machine on demand.",
        "reference": "PM-3",
        "step": "2. Protection",
        "kind": "Emergency stop device",
        "notes": "A complementary measure. It never replaces the guarding.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[PM-3] Emergency Stop&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[PM-3] Emergency Stop</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PRM-004",
      "type": "PRM",
      "parent": "F-12",
      "order": 3,
      "attributes": {
        "title": "Energy Isolation",
        "description": "Lockable device that removes the electrical supply.",
        "reference": "PM-4",
        "step": "2. Protection",
        "kind": "Isolating device with lock",
        "notes": "The procedure is part of the instructions for use.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[PM-4] Energy Isolation&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[PM-4] Energy Isolation</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PRM-005",
      "type": "PRM",
      "parent": "F-12",
      "order": 4,
      "attributes": {
        "title": "Warning Label",
        "description": "Marking at the hot surface of the drive.",
        "reference": "PM-5",
        "step": "3. Information",
        "kind": "Warning marking",
        "notes": "Pictogram for a hot surface, placed at the drive.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[PM-5] Warning Label&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[PM-5] Warning Label</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PRM-006",
      "type": "PRM",
      "parent": "F-12",
      "order": 5,
      "attributes": {
        "title": "Instructions for Use",
        "description": "Procedure for clearing a jam with the machine stopped.",
        "reference": "PM-6",
        "step": "3. Information",
        "kind": "Instructions for use",
        "notes": "The procedure for clearing a jam and the cooling time before cleaning.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[PM-6] Instructions for Use&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[PM-6] Instructions for Use</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PRM-007",
      "type": "PRM",
      "parent": "F-12",
      "order": 6,
      "attributes": {
        "reference": "PM-7",
        "title": "Extra-low Voltage Controls",
        "step": "1. Safe design",
        "kind": "Inherently safe design measure",
        "description": "The controls at the operating position run on 24 volts, so no live part at supply voltage is within reach there. The hazard is removed, not guarded.",
        "notes": "The one measure of the first step in this example. A guard, a stop, an isolator or a marking reduces a risk, and only a design measure like this one eliminates a hazard.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[PM-7] Extra-low Voltage Controls&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[PM-7] Extra-low Voltage Controls</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "PRM-008",
      "type": "PRM",
      "parent": "F-12",
      "order": 7,
      "attributes": {
        "reference": "PM-8",
        "title": "Protected Supply",
        "step": "2. Protection",
        "kind": "Overcurrent and residual current protection",
        "description": "Fuses and a residual current device in the cabinet interrupt a fault current before it can harm.",
        "notes": "Protection, not elimination. A protective device can fail, so the hazard it guards against remains.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[PM-8] Protected Supply&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[PM-8] Protected Supply</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "SAF-001",
      "type": "SAF",
      "parent": "F-13",
      "order": 0,
      "attributes": {
        "title": "Emergency Stop",
        "description": "Stops all drives when an emergency stop device is operated.",
        "reference": "SF-1",
        "priority": "Overrides every other stop command.",
        "operatingMode": "All modes.",
        "trigger": "An emergency stop device is operated.",
        "reaction": "Power is removed from all drives, stop category 0.",
        "safeState": "All drives at standstill and restart inhibited.",
        "feedback": "The device latches and stays visibly pressed. The controller reports the stop on the operator display.",
        "muting": "Never muted or overridden.",
        "restart": "The device is released by turning it, and the machine restarts only by a deliberate start command.",
        "standard": "EN ISO 13849-1:2023",
        "designTargets": "Category 1, one channel with well-tried components.",
        "responseTime": "100 ms",
        "stoppingTime": "500 ms",
        "technology": "Electrical; Electronic",
        "interfaces": "The device contacts to the safety controller. The safe outputs of the controller to the drive enable.",
        "independence": "Independent of the production programme. Shares the safety controller with the door interlock.",
        "defeating": "The device is not muted in any mode and cannot be bypassed without opening the cabinet.",
        "environment": "Indoor, industrial, at the temperatures and humidity the cabinet is rated for.",
        "plr": "PL c",
        "faultsDetected": "A stuck contact of the device. A welded output of the controller.",
        "detectionMeans": "The device contacts are monitored for plausibility at each operation. The outputs are read back at each cycle.",
        "faultHandling": "The drive enable is removed and the machine stays stopped until the fault is cleared.",
        "faultDetectionTime": "At the next demand",
        "faultReactionTime": "100 ms",
        "faultIndication": "A fault message on the operator display and a fault output to the controller.",
        "faultRecovery": "A fault latches until it is cleared by a technician and the function is tested.",
        "powerDisturbances": "Loss of supply removes the drive enable, which is the safe state. Return of supply does not restart the machine.",
        "notes": "A complementary measure. The Door Interlock is the safeguarding.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[SF-1] Emergency Stop&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[SF-1] Emergency Stop</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "SAF-002",
      "type": "SAF",
      "parent": "F-13",
      "order": 1,
      "attributes": {
        "title": "Door Interlock",
        "description": "Stops the drives when the guard door is opened and keeps the door locked until standstill.",
        "reference": "SF-2",
        "priority": "Second to the emergency stop.",
        "operatingMode": "All modes.",
        "trigger": "The guard door leaves the closed position.",
        "reaction": "Power is removed from the drives, stop category 0, and the door lock is released once standstill is reached.",
        "safeState": "Drives at standstill, restart inhibited, door free to open.",
        "feedback": "The lock is visibly released. The controller reports the door as open.",
        "muting": "Never muted or overridden. There is no mode that runs the machine with the door open.",
        "restart": "The door is closed and locked, then a deliberate start command restarts the machine.",
        "standard": "EN ISO 13849-1:2023",
        "designTargets": "Category 3, two channels with cross monitoring.",
        "responseTime": "50 ms",
        "stoppingTime": "500 ms",
        "technology": "Electrical; Electronic; Software",
        "interfaces": "The position detection to the safety controller. The safe outputs of the controller to the drive enable and to the lock.",
        "independence": "Independent of the production programme. Shares the safety controller with the emergency stop.",
        "defeating": "A coded actuator that cannot be replaced by a spare, and a device fixed so that it cannot be removed without a tool.",
        "environment": "Indoor, industrial.",
        "plr": "PL d",
        "faultsDetected": "A discrepancy between the two channels of the position detection. A welded output. A lock that fails to hold.",
        "detectionMeans": "Cross monitoring of the two channels at each cycle. Read-back of the outputs. The lock monitored by its own contact.",
        "faultHandling": "The drive enable is removed and the machine stays stopped until the fault is cleared.",
        "faultDetectionTime": "10 ms",
        "faultReactionTime": "50 ms",
        "faultIndication": "A fault message on the operator display and a fault output to the controller.",
        "faultRecovery": "A fault latches until it is cleared by a technician and the function is tested.",
        "powerDisturbances": "Loss of supply removes the drive enable and holds the lock, which is the safe state. Return of supply does not restart the machine.",
        "notes": "The safeguarding for the drive area. Decomposed into the position detection and the safe torque off.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[SF-2] Door Interlock&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[SF-2] Door Interlock</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "SAF-003",
      "type": "SAF",
      "parent": "SAF-002",
      "order": 0,
      "attributes": {
        "title": "Position Detection",
        "description": "Detects the guard door position on two channels.",
        "reference": "SF-2.1",
        "priority": "Follows the parent function.",
        "operatingMode": "All modes.",
        "trigger": "The guard door leaves the closed position.",
        "reaction": "Both channels signal open to the safety controller.",
        "safeState": "The guard reported open.",
        "feedback": "None of its own. The parent function reports.",
        "muting": "Never muted.",
        "restart": "Follows the parent function.",
        "standard": "EN ISO 13849-1:2023",
        "designTargets": "Category 3, two channels, coded actuator.",
        "responseTime": "20 ms",
        "stoppingTime": "Not applicable",
        "technology": "Mechanical; Electrical",
        "interfaces": "The two channels of the interlocking device to the safety controller.",
        "independence": "Independent of the production programme.",
        "defeating": "Coded actuator. Device fixed with a tool.",
        "environment": "Indoor, industrial. The device rated for the door's cycles.",
        "plr": "PL d",
        "faultsDetected": "A discrepancy between the channels. A stuck actuator.",
        "detectionMeans": "Cross monitoring at each cycle.",
        "faultHandling": "The parent function removes the drive enable.",
        "faultDetectionTime": "10 ms",
        "faultReactionTime": "20 ms",
        "faultIndication": "Through the parent function.",
        "faultRecovery": "Through the parent function.",
        "powerDisturbances": "Loss of supply reads as open, which is the safe direction.",
        "notes": "A subfunction of the Door Interlock.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[SF-2.1] Position Detection&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[SF-2.1] Position Detection</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "SAF-004",
      "type": "SAF",
      "parent": "SAF-002",
      "order": 1,
      "attributes": {
        "title": "Safe Torque Off",
        "description": "Removes torque from the drives on two channels.",
        "reference": "SF-2.2",
        "priority": "Follows the parent function.",
        "operatingMode": "All modes.",
        "trigger": "A stop is demanded by the safety controller.",
        "reaction": "The drive enable is removed on both channels.",
        "safeState": "No torque at the drives.",
        "feedback": "The drive reports the safe torque off state to the controller.",
        "muting": "Never muted.",
        "restart": "The enable is restored only with a deliberate start command.",
        "standard": "EN ISO 13849-1:2023",
        "designTargets": "Category 3, two channels, read-back from the drive.",
        "responseTime": "20 ms",
        "stoppingTime": "500 ms",
        "technology": "Electrical; Electronic",
        "interfaces": "The safe outputs of the safety controller to the drive's safe torque off inputs.",
        "independence": "Independent of the drive's own control.",
        "defeating": "The inputs are inside the cabinet, opened only with the supply isolated.",
        "environment": "Indoor, industrial.",
        "plr": "PL d",
        "faultsDetected": "A welded output. A drive that does not report the state.",
        "detectionMeans": "Read-back of the drive's state at each cycle.",
        "faultHandling": "The parent function keeps the machine stopped.",
        "faultDetectionTime": "10 ms",
        "faultReactionTime": "20 ms",
        "faultIndication": "Through the parent function.",
        "faultRecovery": "Through the parent function.",
        "powerDisturbances": "Loss of supply removes the torque, which is the safe state.",
        "notes": "A subfunction of the Door Interlock.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[SF-2.2] Safe Torque Off&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[SF-2.2] Safe Torque Off</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "REQ-001",
      "type": "REQ",
      "parent": "F-15",
      "order": 0,
      "attributes": {
        "title": "Access Protection",
        "description": "The machine shall prevent access to the drive area while the drives can move.",
        "reference": "R-1",
        "type": "Function/Performance",
        "verificationMethod": "Test",
        "rationale": "Access to the drive area is the common cause of the recorded scenarios.",
        "notes": "The parent of the guarding requirements.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[R-1] Access Protection&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[R-1] Access Protection</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "REQ-002",
      "type": "REQ",
      "parent": "REQ-001",
      "order": 0,
      "attributes": {
        "title": "Guard Fastening",
        "description": "The machine shall retain fixed guards with fasteners that stay attached to the guard.",
        "reference": "R-1.1",
        "type": "Form",
        "verificationMethod": "Inspection",
        "rationale": "Loose fasteners are why a guard is left off after maintenance.",
        "notes": "Expresses the fixed guard.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[R-1.1] Guard Fastening&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[R-1.1] Guard Fastening</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "REQ-003",
      "type": "REQ",
      "parent": "REQ-001",
      "order": 1,
      "attributes": {
        "title": "Guard Interlocking",
        "description": "While the drives can move, the machine shall keep the guard door locked closed.",
        "reference": "R-1.2",
        "type": "Function/Performance",
        "verificationMethod": "Test",
        "rationale": "The drives overrun after a stop command.",
        "notes": "Expresses the door interlock.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[R-1.2] Guard Interlocking&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[R-1.2] Guard Interlocking</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "REQ-004",
      "type": "REQ",
      "parent": "F-15",
      "order": 1,
      "attributes": {
        "title": "Emergency Stop Devices",
        "description": "The machine shall provide an emergency stop device at each operating position.",
        "reference": "R-2",
        "type": "Compliance",
        "verificationMethod": "Test",
        "rationale": "Required at every position occupied while the machine can move.",
        "notes": "Derived from the essential requirement on the emergency stop.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[R-2] Emergency Stop Devices&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[R-2] Emergency Stop Devices</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "REQ-005",
      "type": "REQ",
      "parent": "F-15",
      "order": 2,
      "attributes": {
        "title": "Supply Isolation",
        "description": "The machine shall provide a lockable device that isolates the electrical supply.",
        "reference": "R-3",
        "type": "Fit/Operational",
        "verificationMethod": "Demonstration",
        "rationale": "Maintenance is carried out inside the guarding.",
        "notes": "Expresses the energy isolation.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[R-3] Supply Isolation&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[R-3] Supply Isolation</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "VER-001",
      "type": "VER",
      "parent": "F-16",
      "order": 0,
      "attributes": {
        "title": "Emergency Stop Test",
        "description": "Operate each emergency stop device during a cycle. Release it and attempt a restart without a start command.",
        "reference": "V-1",
        "method": "Test",
        "responsible": "The commissioning engineer, Example Machines",
        "setup": "The machine running the production programme with no material loaded.",
        "acceptanceCriteria": "All drives stop and the machine does not restart on release.",
        "runs": "2026-09-20\tCommissioning engineer\tPassed\tBoth stops within the response time. No restart on release.",
        "notes": "Repeated at each commissioning.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[V-1] Emergency Stop Test&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[V-1] Emergency Stop Test</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "VER-002",
      "type": "VER",
      "parent": "F-16",
      "order": 1,
      "attributes": {
        "title": "Interlock Test",
        "description": "Open the guard door during a cycle. Time the release of the lock against standstill.",
        "reference": "V-2",
        "method": "Test",
        "responsible": "The commissioning engineer, Example Machines",
        "setup": "The machine running the production programme with no material loaded. A stopwatch at the door.",
        "acceptanceCriteria": "The door stays locked until standstill is reached.",
        "runs": "2026-09-20\tCommissioning engineer\tPassed\tLock released after standstill on every attempt.",
        "notes": "Repeated at each commissioning.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[V-2] Interlock Test&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[V-2] Interlock Test</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "VER-003",
      "type": "VER",
      "parent": "F-16",
      "order": 2,
      "attributes": {
        "title": "Guard Inspection",
        "description": "Remove each fixed guard panel and handle it as maintenance would.",
        "reference": "V-3",
        "method": "Inspection",
        "responsible": "The maintenance technician",
        "setup": "The machine isolated and locked. Each fixed guard panel removed in turn.",
        "acceptanceCriteria": "No fastener separates from the guard without a tool.",
        "runs": "2026-09-19\tMaintenance technician\tPassed\tAll fasteners captive.",
        "notes": "Repeated when a guard is replaced.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[V-3] Guard Inspection&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[V-3] Guard Inspection</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    },
    {
      "id": "VER-004",
      "type": "VER",
      "parent": "F-16",
      "order": 3,
      "attributes": {
        "title": "Circuit Analysis",
        "description": "Review the safety circuit against the claimed architecture and reliability data.",
        "reference": "V-4",
        "method": "Analysis",
        "responsible": "The functional safety engineer, Example Machines",
        "setup": "The circuit diagrams, the supplier data for the safety controller, the interlock and the drive.",
        "acceptanceCriteria": "The achieved performance level is not lower than the required one for each safety function.",
        "runs": "2026-09-15\tFunctional safety engineer\tPassed\tPL d achieved for the door interlock, PL c for the emergency stop.",
        "notes": "Redone when a safety-related part is replaced by another type.",
        "drawing": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" version=\"1.1\" width=\"362px\" height=\"162px\" viewBox=\"0 0 362 162\" content=\"&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;&lt;diagram id=&quot;placeholder&quot; name=&quot;Page-1&quot;&gt;&lt;mxGraphModel dx=&quot;800&quot; dy=&quot;500&quot; grid=&quot;1&quot; gridSize=&quot;10&quot; guides=&quot;1&quot; tooltips=&quot;1&quot; connect=&quot;1&quot; arrows=&quot;1&quot; fold=&quot;1&quot; page=&quot;1&quot; pageScale=&quot;1&quot; pageWidth=&quot;827&quot; pageHeight=&quot;1169&quot; math=&quot;0&quot; shadow=&quot;0&quot;&gt;&lt;root&gt;&lt;mxCell id=&quot;0&quot;/&gt;&lt;mxCell id=&quot;1&quot; parent=&quot;0&quot;/&gt;&lt;mxCell id=&quot;2&quot; value=&quot;[V-4] Circuit Analysis&quot; style=&quot;rounded=1;whiteSpace=wrap;html=1;fillColor=#f5f5f5;strokeColor=#666666;fontColor=#333333;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;40&quot; width=&quot;280&quot; height=&quot;80&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;mxCell id=&quot;3&quot; value=&quot;Placeholder, to be drawn&quot; style=&quot;text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontColor=#666666;&quot; vertex=&quot;1&quot; parent=&quot;1&quot;&gt;&lt;mxGeometry x=&quot;40&quot; y=&quot;130&quot; width=&quot;280&quot; height=&quot;30&quot; as=&quot;geometry&quot;/&gt;&lt;/mxCell&gt;&lt;/root&gt;&lt;/mxGraphModel&gt;&lt;/diagram&gt;&lt;/mxfile&gt;\"><defs/><g><g data-cell-id=\"0\"><g data-cell-id=\"1\"><g data-cell-id=\"2\"><g><rect x=\"40\" y=\"40\" width=\"280\" height=\"80\" rx=\"12\" ry=\"12\" fill=\"#f5f5f5\" stroke=\"#666666\" pointer-events=\"all\"/></g><g><text fill=\"#333333\" font-family=\"Helvetica\" font-size=\"12px\" text-anchor=\"middle\"><tspan x=\"180\" y=\"84\">[V-4] Circuit Analysis</tspan></text></g></g><g data-cell-id=\"3\"><g><text x=\"180\" y=\"149\" fill=\"#666666\" font-family=\"Helvetica\" font-size=\"12px\" font-style=\"italic\" text-anchor=\"middle\">Placeholder, to be drawn</text></g></g></g></g></g></svg>"
      }
    }
  ],
  "relationships": [
    {
      "type": "elm-decomposes-into-elm",
      "source": "ELM-001",
      "target": "ELM-002"
    },
    {
      "type": "elm-decomposes-into-elm",
      "source": "ELM-001",
      "target": "ELM-005"
    },
    {
      "type": "elm-decomposes-into-elm",
      "source": "ELM-001",
      "target": "ELM-006"
    },
    {
      "type": "elm-decomposes-into-elm",
      "source": "ELM-001",
      "target": "ELM-008"
    },
    {
      "type": "elm-decomposes-into-elm",
      "source": "ELM-002",
      "target": "ELM-003"
    },
    {
      "type": "elm-decomposes-into-elm",
      "source": "ELM-002",
      "target": "ELM-004"
    },
    {
      "type": "elm-decomposes-into-elm",
      "source": "ELM-006",
      "target": "ELM-007"
    },
    {
      "type": "act-interacts-with-elm",
      "source": "ACT-001",
      "target": "ELM-001"
    },
    {
      "type": "act-interacts-with-elm",
      "source": "ACT-002",
      "target": "ELM-001"
    },
    {
      "type": "act-interacts-with-elm",
      "source": "ACT-003",
      "target": "ELM-001"
    },
    {
      "type": "elm-undergoes-phs",
      "source": "ELM-001",
      "target": "PHS-001"
    },
    {
      "type": "elm-undergoes-phs",
      "source": "ELM-001",
      "target": "PHS-002"
    },
    {
      "type": "elm-undergoes-phs",
      "source": "ELM-001",
      "target": "PHS-003"
    },
    {
      "type": "elm-undergoes-phs",
      "source": "ELM-001",
      "target": "PHS-004"
    },
    {
      "type": "act-performs-tsk",
      "source": "ACT-001",
      "target": "TSK-001"
    },
    {
      "type": "act-performs-tsk",
      "source": "ACT-001",
      "target": "TSK-002"
    },
    {
      "type": "act-performs-tsk",
      "source": "ACT-002",
      "target": "TSK-003"
    },
    {
      "type": "act-performs-tsk",
      "source": "ACT-003",
      "target": "TSK-004"
    },
    {
      "type": "tsk-occurs-during-phs",
      "source": "TSK-001",
      "target": "PHS-002"
    },
    {
      "type": "tsk-occurs-during-phs",
      "source": "TSK-002",
      "target": "PHS-002"
    },
    {
      "type": "tsk-occurs-during-phs",
      "source": "TSK-003",
      "target": "PHS-003"
    },
    {
      "type": "tsk-occurs-during-phs",
      "source": "TSK-004",
      "target": "PHS-003"
    },
    {
      "type": "elm-subject-to-leg",
      "source": "ELM-001",
      "target": "LEG-001"
    },
    {
      "type": "elm-subject-to-leg",
      "source": "ELM-001",
      "target": "LEG-002"
    },
    {
      "type": "elm-applies-hst",
      "source": "ELM-001",
      "target": "HST-001"
    },
    {
      "type": "elm-applies-hst",
      "source": "ELM-002",
      "target": "HST-002"
    },
    {
      "type": "elm-applies-hst",
      "source": "ELM-007",
      "target": "HST-003"
    },
    {
      "type": "elm-applies-hst",
      "source": "ELM-008",
      "target": "HST-004"
    },
    {
      "type": "elm-applies-osp",
      "source": "ELM-002",
      "target": "OSP-001"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-002",
      "target": "ESR-019"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-002",
      "target": "ESR-020"
    },
    {
      "type": "cas-conducted-under-leg",
      "source": "CAS-001",
      "target": "LEG-001"
    },
    {
      "type": "cas-conducted-under-leg",
      "source": "CAS-002",
      "target": "LEG-001"
    },
    {
      "type": "ntb-performs-cas",
      "source": "NTB-001",
      "target": "CAS-002"
    },
    {
      "type": "hst-harmonised-under-leg",
      "source": "HST-001",
      "target": "LEG-001"
    },
    {
      "type": "hst-harmonised-under-leg",
      "source": "HST-002",
      "target": "LEG-001"
    },
    {
      "type": "hst-harmonised-under-leg",
      "source": "HST-003",
      "target": "LEG-001"
    },
    {
      "type": "hst-harmonised-under-leg",
      "source": "HST-004",
      "target": "LEG-001"
    },
    {
      "type": "hst-contains-hsr",
      "source": "HST-001",
      "target": "HSR-001"
    },
    {
      "type": "hst-contains-hsr",
      "source": "HST-001",
      "target": "HSR-002"
    },
    {
      "type": "hst-contains-hsr",
      "source": "HST-002",
      "target": "HSR-003"
    },
    {
      "type": "hst-contains-hsr",
      "source": "HST-002",
      "target": "HSR-004"
    },
    {
      "type": "hst-contains-hsr",
      "source": "HST-003",
      "target": "HSR-005"
    },
    {
      "type": "hst-contains-hsr",
      "source": "HST-003",
      "target": "HSR-006"
    },
    {
      "type": "hst-contains-hsr",
      "source": "HST-004",
      "target": "HSR-007"
    },
    {
      "type": "hst-contains-hsr",
      "source": "HST-004",
      "target": "HSR-008"
    },
    {
      "type": "osp-contains-osr",
      "source": "OSP-001",
      "target": "OSR-001"
    },
    {
      "type": "elm-exhibits-haz",
      "source": "ELM-005",
      "target": "HAZ-001"
    },
    {
      "type": "elm-exhibits-haz",
      "source": "ELM-005",
      "target": "HAZ-002"
    },
    {
      "type": "elm-exhibits-haz",
      "source": "ELM-005",
      "target": "HAZ-006"
    },
    {
      "type": "elm-exhibits-haz",
      "source": "ELM-002",
      "target": "HAZ-003"
    },
    {
      "type": "elm-exhibits-haz",
      "source": "ELM-008",
      "target": "HAZ-004"
    },
    {
      "type": "elm-exhibits-haz",
      "source": "ELM-008",
      "target": "HAZ-005"
    },
    {
      "type": "haz-contributes-to-scn",
      "source": "HAZ-001",
      "target": "SCN-001"
    },
    {
      "type": "haz-contributes-to-scn",
      "source": "HAZ-003",
      "target": "SCN-003"
    },
    {
      "type": "haz-contributes-to-scn",
      "source": "HAZ-004",
      "target": "SCN-002"
    },
    {
      "type": "haz-contributes-to-scn",
      "source": "HAZ-006",
      "target": "SCN-004"
    },
    {
      "type": "esr-triggered-by-haz",
      "source": "ESR-008",
      "target": "HAZ-001"
    },
    {
      "type": "esr-triggered-by-haz",
      "source": "ESR-018",
      "target": "HAZ-002"
    },
    {
      "type": "esr-triggered-by-haz",
      "source": "ESR-006",
      "target": "HAZ-003"
    },
    {
      "type": "esr-triggered-by-haz",
      "source": "ESR-014",
      "target": "HAZ-004"
    },
    {
      "type": "esr-triggered-by-haz",
      "source": "ESR-014",
      "target": "HAZ-005"
    },
    {
      "type": "tsk-gives-rise-to-scn",
      "source": "TSK-002",
      "target": "SCN-001"
    },
    {
      "type": "tsk-gives-rise-to-scn",
      "source": "TSK-003",
      "target": "SCN-002"
    },
    {
      "type": "tsk-gives-rise-to-scn",
      "source": "TSK-003",
      "target": "SCN-003"
    },
    {
      "type": "tsk-gives-rise-to-scn",
      "source": "TSK-004",
      "target": "SCN-004"
    },
    {
      "type": "act-exposed-in-scn",
      "source": "ACT-001",
      "target": "SCN-001"
    },
    {
      "type": "act-exposed-in-scn",
      "source": "ACT-002",
      "target": "SCN-002"
    },
    {
      "type": "act-exposed-in-scn",
      "source": "ACT-002",
      "target": "SCN-003"
    },
    {
      "type": "act-exposed-in-scn",
      "source": "ACT-003",
      "target": "SCN-004"
    },
    {
      "type": "prm-reduces-risk-of-scn",
      "source": "PRM-002",
      "target": "SCN-001"
    },
    {
      "type": "prm-reduces-risk-of-scn",
      "source": "PRM-004",
      "target": "SCN-002"
    },
    {
      "type": "prm-reduces-risk-of-scn",
      "source": "PRM-004",
      "target": "SCN-003"
    },
    {
      "type": "prm-reduces-risk-of-scn",
      "source": "PRM-006",
      "target": "SCN-004"
    },
    {
      "type": "prm-implements-hsr",
      "source": "PRM-002",
      "target": "HSR-005"
    },
    {
      "type": "prm-implements-hsr",
      "source": "PRM-002",
      "target": "HSR-006"
    },
    {
      "type": "prm-implements-hsr",
      "source": "PRM-003",
      "target": "HSR-007"
    },
    {
      "type": "prm-implements-osr",
      "source": "PRM-003",
      "target": "OSR-001"
    },
    {
      "type": "saf-decomposes-into-saf",
      "source": "SAF-002",
      "target": "SAF-003"
    },
    {
      "type": "saf-decomposes-into-saf",
      "source": "SAF-002",
      "target": "SAF-004"
    },
    {
      "type": "saf-realises-prm",
      "source": "SAF-001",
      "target": "PRM-003"
    },
    {
      "type": "saf-realises-prm",
      "source": "SAF-002",
      "target": "PRM-002"
    },
    {
      "type": "prm-allocated-to-elm",
      "source": "PRM-001",
      "target": "ELM-006"
    },
    {
      "type": "prm-allocated-to-elm",
      "source": "PRM-002",
      "target": "ELM-007"
    },
    {
      "type": "prm-allocated-to-elm",
      "source": "PRM-003",
      "target": "ELM-004"
    },
    {
      "type": "prm-allocated-to-elm",
      "source": "PRM-004",
      "target": "ELM-008"
    },
    {
      "type": "saf-allocated-to-elm",
      "source": "SAF-001",
      "target": "ELM-003"
    },
    {
      "type": "saf-allocated-to-elm",
      "source": "SAF-002",
      "target": "ELM-003"
    },
    {
      "type": "saf-allocated-to-elm",
      "source": "SAF-003",
      "target": "ELM-007"
    },
    {
      "type": "saf-allocated-to-elm",
      "source": "SAF-004",
      "target": "ELM-005"
    },
    {
      "type": "hsr-covers-esr",
      "source": "HSR-002",
      "target": "ESR-008"
    },
    {
      "type": "hsr-covers-esr",
      "source": "HSR-003",
      "target": "ESR-008"
    },
    {
      "type": "hsr-covers-esr",
      "source": "HSR-005",
      "target": "ESR-012"
    },
    {
      "type": "hsr-covers-esr",
      "source": "HSR-006",
      "target": "ESR-012"
    },
    {
      "type": "hsr-covers-esr",
      "source": "HSR-007",
      "target": "ESR-006"
    },
    {
      "type": "hsr-covers-esr",
      "source": "HSR-008",
      "target": "ESR-018"
    },
    {
      "type": "osr-supports-esr",
      "source": "OSR-001",
      "target": "ESR-006"
    },
    {
      "type": "elm-satisfies-esr",
      "source": "ELM-005",
      "target": "ESR-008"
    },
    {
      "type": "elm-satisfies-esr",
      "source": "ELM-006",
      "target": "ESR-010"
    },
    {
      "type": "elm-satisfies-esr",
      "source": "ELM-008",
      "target": "ESR-014"
    },
    {
      "type": "elm-satisfies-esr",
      "source": "ELM-002",
      "target": "ESR-019"
    },
    {
      "type": "elm-satisfies-hsr",
      "source": "ELM-007",
      "target": "HSR-005"
    },
    {
      "type": "elm-satisfies-hsr",
      "source": "ELM-003",
      "target": "HSR-003"
    },
    {
      "type": "elm-satisfies-osr",
      "source": "ELM-003",
      "target": "OSR-001"
    },
    {
      "type": "req-decomposes-into-req",
      "source": "REQ-001",
      "target": "REQ-002"
    },
    {
      "type": "req-decomposes-into-req",
      "source": "REQ-001",
      "target": "REQ-003"
    },
    {
      "type": "req-derives-from-hsr",
      "source": "REQ-003",
      "target": "HSR-005"
    },
    {
      "type": "req-derives-from-hsr",
      "source": "REQ-003",
      "target": "HSR-006"
    },
    {
      "type": "req-derives-from-hsr",
      "source": "REQ-004",
      "target": "HSR-007"
    },
    {
      "type": "req-derives-from-osr",
      "source": "REQ-004",
      "target": "OSR-001"
    },
    {
      "type": "req-expresses-prm",
      "source": "REQ-002",
      "target": "PRM-001"
    },
    {
      "type": "req-expresses-prm",
      "source": "REQ-004",
      "target": "PRM-003"
    },
    {
      "type": "req-expresses-prm",
      "source": "REQ-005",
      "target": "PRM-004"
    },
    {
      "type": "req-expresses-saf",
      "source": "REQ-003",
      "target": "SAF-002"
    },
    {
      "type": "req-expresses-saf",
      "source": "REQ-004",
      "target": "SAF-001"
    },
    {
      "type": "elm-satisfies-req",
      "source": "ELM-005",
      "target": "REQ-001"
    },
    {
      "type": "elm-satisfies-req",
      "source": "ELM-006",
      "target": "REQ-002"
    },
    {
      "type": "elm-satisfies-req",
      "source": "ELM-007",
      "target": "REQ-003"
    },
    {
      "type": "elm-satisfies-req",
      "source": "ELM-004",
      "target": "REQ-004"
    },
    {
      "type": "elm-satisfies-req",
      "source": "ELM-008",
      "target": "REQ-005"
    },
    {
      "type": "ver-verifies-req",
      "source": "VER-001",
      "target": "REQ-004"
    },
    {
      "type": "ver-verifies-req",
      "source": "VER-002",
      "target": "REQ-003"
    },
    {
      "type": "ver-verifies-req",
      "source": "VER-003",
      "target": "REQ-002"
    },
    {
      "type": "req-derives-from-esr",
      "source": "REQ-004",
      "target": "ESR-006"
    },
    {
      "type": "req-derives-from-esr",
      "source": "REQ-001",
      "target": "ESR-008"
    },
    {
      "type": "ver-verifies-esr",
      "source": "VER-002",
      "target": "ESR-012"
    },
    {
      "type": "ver-verifies-hsr",
      "source": "VER-004",
      "target": "HSR-003"
    },
    {
      "type": "ver-verifies-osr",
      "source": "VER-001",
      "target": "OSR-001"
    },
    {
      "type": "cas-assesses-elm",
      "source": "CAS-001",
      "target": "ELM-001"
    },
    {
      "type": "cas-assesses-elm",
      "source": "CAS-002",
      "target": "ELM-003"
    },
    {
      "type": "prm-reduces-risk-of-scn",
      "source": "PRM-005",
      "target": "SCN-004"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-001"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-002"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-003"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-004"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-005"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-006"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-007"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-008"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-009"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-010"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-011"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-012"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-013"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-014"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-015"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-016"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-017"
    },
    {
      "type": "leg-contains-esr",
      "source": "LEG-001",
      "target": "ESR-018"
    },
    {
      "type": "esr-triggered-by-haz",
      "source": "ESR-015",
      "target": "HAZ-006"
    },
    {
      "type": "esr-triggered-by-haz",
      "source": "ESR-010",
      "target": "HAZ-001"
    },
    {
      "type": "ver-verifies-esr",
      "source": "VER-003",
      "target": "ESR-011"
    },
    {
      "type": "elm-satisfies-esr",
      "source": "ELM-007",
      "target": "ESR-012"
    },
    {
      "type": "elm-decomposes-into-elm",
      "source": "ELM-002",
      "target": "ELM-009"
    },
    {
      "type": "elm-exhibits-haz",
      "source": "ELM-009",
      "target": "HAZ-007"
    },
    {
      "type": "act-interacts-with-elm",
      "source": "ACT-001",
      "target": "ELM-009"
    },
    {
      "type": "esr-triggered-by-haz",
      "source": "ESR-014",
      "target": "HAZ-007"
    },
    {
      "type": "prm-eliminates-haz",
      "source": "PRM-007",
      "target": "HAZ-007"
    },
    {
      "type": "prm-allocated-to-elm",
      "source": "PRM-007",
      "target": "ELM-009"
    },
    {
      "type": "prm-allocated-to-elm",
      "source": "PRM-008",
      "target": "ELM-008"
    },
    {
      "type": "prm-reduces-risk-of-scn",
      "source": "PRM-008",
      "target": "SCN-002"
    },
    {
      "type": "prm-reduces-risk-of-scn",
      "source": "PRM-001",
      "target": "SCN-001"
    },
    {
      "type": "prm-reduces-risk-of-scn",
      "source": "PRM-003",
      "target": "SCN-001"
    },
    {
      "type": "prm-reduces-risk-of-scn",
      "source": "PRM-003",
      "target": "SCN-003"
    },
    {
      "type": "prm-implements-hsr",
      "source": "PRM-007",
      "target": "HSR-002"
    },
    {
      "type": "elm-satisfies-esr",
      "source": "ELM-009",
      "target": "ESR-014"
    }
  ]
};
