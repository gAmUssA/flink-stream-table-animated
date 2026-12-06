import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('section-core-concept')
export class SectionCoreConcept extends LitElement {
  override createRenderRoot() { return this; }


  override render() {
    return html`
      <h2 class="section-title">Dynamic Tables &amp; Changelog Streams</h2>
      <div class="description">
        In Flink SQL, a Dynamic Table is the core abstraction. It represents data that changes over time,
        and can be queried continuously using standard SQL.
      </div>

      <div class="visualization">
        <!-- First IDE Window - Duality Visualization -->
        <div class="ide-window">
          <div class="ide-titlebar">
            <div class="ide-titlebar-buttons">
              <span class="ide-titlebar-btn close"></span>
              <span class="ide-titlebar-btn minimize"></span>
              <span class="ide-titlebar-btn maximize"></span>
            </div>
            <span class="ide-titlebar-title">concept.md — Table-Stream Duality</span>
          </div>
          <div class="ide-content">
            <div class="duality-container">
              <div class="duality-box stream-box">
                <h3>CHANGELOG STREAM</h3>
                <p>Sequence of changes</p>
                <code>+I, -U, +U, -D</code>
              </div>
              <span class="duality-arrow">⇄</span>
              <div class="duality-box table-box">
                <h3>DYNAMIC TABLE</h3>
                <p>Queryable snapshot</p>
                <code>SELECT * FROM ...</code>
              </div>
            </div>
          </div>
        </div>

        <!-- Second IDE Window - SQL Example -->
        <div class="ide-window">
          <div class="ide-titlebar">
            <div class="ide-titlebar-buttons">
              <span class="ide-titlebar-btn close"></span>
              <span class="ide-titlebar-btn minimize"></span>
              <span class="ide-titlebar-btn maximize"></span>
            </div>
            <span class="ide-titlebar-title">example.sql</span>
          </div>
          <div class="ide-content">
            <div class="ide-editor">
              <div class="ide-line-numbers">
                <div class="ide-line-number">1</div>
                <div class="ide-line-number">2</div>
                <div class="ide-line-number highlighted">3</div>
                <div class="ide-line-number highlighted">4</div>
                <div class="ide-line-number highlighted">5</div>
              </div>
              <div class="ide-code-content">
                <div class="ide-code-line"><span class="comment">-- Query a dynamic table with standard SQL</span></div>
                <div class="ide-code-line"><span class="comment">-- Results update continuously as data arrives</span></div>
                <div class="ide-code-line highlighted"><span class="keyword">SELECT</span> user_id, <span class="function">SUM</span>(amount) <span class="keyword">AS</span> total</div>
                <div class="ide-code-line highlighted"><span class="keyword">FROM</span> orders</div>
                <div class="ide-code-line highlighted"><span class="keyword">GROUP BY</span> user_id;</div>
              </div>
            </div>
          </div>
        </div>

        <div class="info-box">
          <strong>Key Insight:</strong> Every SQL query on a dynamic table produces a changelog stream.
          <em>Global</em> aggregations (GROUP BY without windows) emit updates (-U, +U), 
          while <em>windowed</em> aggregations and simple projections emit inserts (+I) only.
        </div>

        <div class="docs-links">
          <strong>Learn More:</strong>
          <div class="docs-links-list">
            <a href="https://nightlies.apache.org/flink/flink-docs-release-2.2/docs/dev/table/concepts/dynamic_tables/" target="_blank" rel="noopener">Dynamic Tables</a>
            <a href="https://nightlies.apache.org/flink/flink-docs-release-2.2/docs/dev/table/concepts/overview/" target="_blank" rel="noopener">Streaming Concepts</a>
            <a href="https://nightlies.apache.org/flink/flink-docs-release-2.2/docs/dev/table/data_stream_api/" target="_blank" rel="noopener">Changelog Streams</a>
          </div>
        </div>

        <div class="feature-grid">
          <div class="feature-card">
            <div class="feature-card-header">SQL Queries</div>
            <div class="feature-card-body">
              <p>Write standard SQL on streaming data</p>
            </div>
          </div>
          <div class="feature-card">
            <div class="feature-card-header">Table API</div>
            <div class="feature-card-body">
              <p>Fluent Java/Scala/Python API</p>
            </div>
          </div>
          <div class="feature-card">
            <div class="feature-card-header">Unified Batch & Stream</div>
            <div class="feature-card-body">
              <p>Same queries for both modes</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'section-core-concept': SectionCoreConcept;
  }
}
